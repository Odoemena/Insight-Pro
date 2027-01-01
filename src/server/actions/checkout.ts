'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { quote, rangeProblem } from '../../lib/booking'
import { addDays, today } from '../../lib/dates'
import type { Booking } from '../../types'
import { refreshAll } from '../admin'
import { syncCalendar } from '../calendarSync'
import { addNewsletterContact } from '../email'
import { toStay } from '../public'
import { mutate, newId, nowISO } from '../store'
import { balanceCheckoutUrl, pence, stripe, stripeConfigured } from '../stripe'

/*
 * A guest books online: hold the dates with a pending booking, then send them to Stripe
 * Checkout to pay. The booking is confirmed once Stripe says the money arrived (webhook or
 * confirmation page). If they never pay, the hold lapses and the dates free up again.
 */

const inputSchema = z.object({
  staySlug: z.string().min(1),
  checkIn: z.iso.date(),
  checkOut: z.iso.date(),
  guests: z.number().int().min(1).max(30),
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  email: z.email().max(200),
  phone: z.string().trim().min(6).max(30),
  arrival: z.string().max(40),
  message: z.string().trim().max(1000),
  payment: z.enum(['full', 'deposit']),
  marketing: z.boolean(),
})

export type CheckoutInput = z.input<typeof inputSchema>

/** Stripe's shortest allowed Checkout lifetime */
const PAY_WITHIN_MINUTES = 30

export async function startCheckout(input: CheckoutInput): Promise<{ url: string } | { error: string }> {
  if (!stripeConfigured()) return { error: 'Online payment is not set up yet. Please contact us to book.' }
  const parsed = inputSchema.safeParse(input)
  if (!parsed.success) return { error: 'Please check your details and try again.' }
  const v = parsed.data
  const email = v.email.toLowerCase()
  // Fresh check of the Airbnb calendar first, so dates just booked there cannot be paid for here.
  // If Airbnb cannot be reached, the last saved copy of its calendar is used.
  await syncCalendar(v.staySlug)

  const expiresAt = Math.floor(Date.now() / 1000) + PAY_WITHIN_MINUTES * 60
  // A few minutes longer than the payment page, so a payment made at the last second still finds its dates
  const holdUntil = new Date((expiresAt + 5 * 60) * 1000).toISOString()

  type Held = { booking: Booking; payNow: number; stayName: string; nights: number; staleSessions: string[] }
  const held = await mutate((db): Held | { error: string } => {
    if (!db.settings.bookings.accepting) return { error: db.settings.bookings.closedMessage }
    const record = db.stays.find((s) => s.slug === v.staySlug && s.status === 'live')
    if (!record) return { error: 'That apartment is not available to book.' }
    if (v.guests > record.guests) return { error: `${record.name} sleeps up to ${record.guests}.` }
    if (v.checkOut > addDays(today(), db.settings.bookings.horizonDays)) return { error: 'Those dates are further ahead than we take bookings for. Please contact us.' }

    // The same guest trying again (e.g. they pressed Back on the payment page): drop their earlier hold
    const staleSessions: string[] = []
    for (const b of db.bookings) {
      if (b.status === 'pending' && b.stripe && b.paid === 0 && b.staySlug === v.staySlug && b.guest.email === email && v.checkIn < b.checkOut && v.checkOut > b.checkIn) {
        b.status = 'cancelled'
        b.cancelledAt = nowISO()
        b.updatedAt = nowISO()
        staleSessions.push(b.stripe.sessionId)
      }
    }

    // Prices and availability worked out again here, from the server's own data
    const stay = toStay(db, record)
    const problem = rangeProblem(stay, v.checkIn, v.checkOut)
    if (problem) return { error: problem }
    const q = quote(stay, v.checkIn, v.checkOut)
    const plan = v.payment === 'deposit' && q.depositAllowed ? 'deposit' : 'full'
    const payNow = plan === 'deposit' ? q.deposit : q.total

    const now = nowISO()
    const booking: Booking = {
      id: newId(),
      ref: `IP-${db.nextRef++}`,
      staySlug: record.slug,
      checkIn: v.checkIn,
      checkOut: v.checkOut,
      guests: v.guests,
      guest: { firstName: v.firstName, lastName: v.lastName, email, phone: v.phone },
      source: 'direct',
      status: 'pending',
      payment: 'unpaid',
      total: q.total,
      paid: 0,
      quotedTotal: q.total,
      arrival: v.arrival || undefined,
      guestNotes: v.message || undefined,
      createdAt: now,
      updatedAt: now,
      holdUntil,
      // The real session id is filled in below, once Stripe has made it
      stripe: { sessionId: '', plan },
    }
    db.bookings.unshift(booking)

    if (v.marketing && !db.subscribers.some((s) => s.email === email && !s.unsubscribed)) {
      const existing = db.subscribers.find((s) => s.email === email)
      if (existing) existing.unsubscribed = false
      else db.subscribers.unshift({ id: newId(), name: `${v.firstName} ${v.lastName}`, email, source: 'Online booking', createdAt: now })
    }
    return { booking, payNow, stayName: record.name, nights: q.nights, staleSessions }
  })
  if ('error' in held) return held

  const { booking, payNow, stayName, nights, staleSessions } = held
  if (v.marketing) await addNewsletterContact({ email, name: `${v.firstName} ${v.lastName}` })
  // Close the guest's earlier payment pages, so an old tab cannot be paid as well
  await Promise.all(staleSessions.filter(Boolean).map((id) => stripe().checkout.sessions.expire(id).catch(() => undefined)))

  const h = await headers()
  const origin = h.get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:5392'
  const back = new URLSearchParams({ checkIn: v.checkIn, checkOut: v.checkOut, guests: String(v.guests) })

  try {
    const session = await stripe().checkout.sessions.create(
      {
        mode: 'payment',
        customer_email: email,
        customer_creation: 'always',
        client_reference_id: booking.id,
        metadata: { bookingId: booking.id, ref: booking.ref },
        expires_at: expiresAt,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'gbp',
              unit_amount: pence(payNow),
              product_data: {
                name: `${stayName}: ${nights} ${nights === 1 ? 'night' : 'nights'}`,
                description: `${booking.ref} · ${v.checkIn} to ${v.checkOut} · ${booking.stripe!.plan === 'deposit' ? 'Deposit' : 'Paid in full'}`,
              },
            },
          },
        ],
        payment_intent_data: {
          description: `${booking.ref} ${stayName}`,
          metadata: { bookingId: booking.id, ref: booking.ref },
          // Deposit bookings keep the card on file, so the balance can be taken before arrival
          ...(booking.stripe!.plan === 'deposit' ? { setup_future_usage: 'off_session' as const } : {}),
        },
        success_url: `${origin}/book/${booking.staySlug}/confirmed?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${origin}/book/${booking.staySlug}?${back}`,
      },
      // A retry of this same request cannot create a second payment page
      { idempotencyKey: `checkout-${booking.id}` },
    )
    await mutate((db) => {
      const b = db.bookings.find((x) => x.id === booking.id)
      if (b?.stripe) b.stripe.sessionId = session.id
    })
    refreshAll()
    if (!session.url) throw new Error('Stripe returned no payment page')
    return { url: session.url }
  } catch (e) {
    console.error('Stripe Checkout failed', e)
    // Let the dates go again, since the guest cannot pay
    await mutate((db) => {
      const b = db.bookings.find((x) => x.id === booking.id)
      if (b && b.status === 'pending') {
        b.status = 'cancelled'
        b.cancelledAt = nowISO()
      }
    })
    refreshAll()
    return { error: 'We could not open the payment page. Nothing has been charged; please try again in a moment.' }
  }
}

/** The "Pay your balance" button on the page linked from the guest's email */
export async function payBalance(fd: FormData) {
  const id = String(fd.get('id') ?? '')
  const token = String(fd.get('t') ?? '')
  const origin = (await headers()).get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:5392'
  const result = await balanceCheckoutUrl(id, token, origin).catch(() => ({ error: 'We could not open the payment page. Please try again.' }))
  if ('url' in result) redirect(result.url)
  redirect(`/pay/${encodeURIComponent(id)}?t=${encodeURIComponent(token)}&problem=${encodeURIComponent(result.error)}`)
}
