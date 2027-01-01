import { randomBytes } from 'node:crypto'
import Stripe from 'stripe'
import { formatMoney } from '../lib/booking'
import { addDays, today } from '../lib/dates'
import type { Booking, Db, ISODate, PaymentStatus } from '../types'
import { refreshAll } from './admin'
import { sendBalanceLinkEmail, sendBalancePaidEmail, sendBookingEmails } from './email'
import { sendArrivalGuideIfDue } from './jobs'
import { effectivePolicy } from './public'
import { mutate, nowISO, readDb } from './store'

/*
 * Online payment with Stripe Checkout. The guest pays on Stripe's own page, so card details
 * never touch this site. Keys come from the environment (see .env.example): test keys
 * (sk_test_…) while building, live keys (sk_live_…) only on the live site.
 */

let client: Stripe | null = null

export const stripeConfigured = () => Boolean(process.env.STRIPE_SECRET_KEY)

/** Created on first use, so a build without keys still works */
export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) throw new Error('STRIPE_SECRET_KEY is not set')
  client ??= new Stripe(key)
  return client
}

/** Pounds → pence, as Stripe wants */
export const pence = (pounds: number) => Math.round(pounds * 100)

const paymentStatus = (paid: number, total: number): PaymentStatus => (paid <= 0 ? 'unpaid' : paid >= total - 0.005 ? 'paid' : 'deposit')

/**
 * Refreshes the site's pages after a payment. This code also runs while a page is being drawn
 * (the confirmation and pay-balance pages), where Next.js does not allow a refresh and throws;
 * that page shows the latest data anyway, so the refresh is simply skipped there.
 */
function refreshPages() {
  try {
    refreshAll()
  } catch {
    // Called during a page render: nothing to refresh
  }
}

const idOf = (x: string | { id: string } | null | undefined) => (typeof x === 'string' ? x : x?.id)

/**
 * A Checkout Session was paid: confirm its booking and record the money. Called from the
 * webhook and from the confirmation page (whichever comes first); running it twice is harmless.
 * Returns the booking, or undefined if no booking matches.
 */
export async function settleSession(sessionId: string): Promise<Booking | undefined> {
  const session = await stripe().checkout.sessions.retrieve(sessionId, { expand: ['payment_intent'] })
  if (session.payment_status !== 'paid') return undefined
  const bookingId = session.metadata?.bookingId
  if (!bookingId) return undefined
  const pi = typeof session.payment_intent === 'object' ? session.payment_intent : null
  const amount = (session.amount_total ?? 0) / 100
  if (session.metadata?.kind === 'balance') return recordBalancePaid(bookingId, idOf(session.payment_intent), amount, 'paid through the balance link')

  let changed = false
  const booking = await mutate((db) => {
    const b = db.bookings.find((x) => x.id === bookingId)
    if (!b || !b.stripe || b.stripe.sessionId !== session.id) return b
    if (b.stripe.paymentIntentId) return b // already settled
    changed = true
    b.stripe.paymentIntentId = idOf(session.payment_intent)
    b.stripe.customerId = idOf(session.customer)
    b.stripe.paymentMethodId = idOf(pi?.payment_method)
    b.paid = Math.round((b.paid + amount) * 100) / 100
    b.payment = paymentStatus(b.paid, b.total)
    // Paid after the hold lapsed (rare): it is still the guest's booking, so confirm it; the admin sees it in the log
    b.status = b.status === 'cancelled' || b.status === 'pending' ? 'confirmed' : b.status
    b.cancelledAt = undefined
    b.holdUntil = undefined
    b.updatedAt = nowISO()
    return b
  })
  if (changed && booking) {
    await mutate(() => undefined, { action: 'Online payment', detail: `${booking.ref}: £${amount} paid by card (${booking.guest.firstName} ${booking.guest.lastName})` })
    refreshPages()
    const db = await readDb()
    // Sent once: only the call that settled the payment gets here
    await sendBookingEmails(db, booking)
    // Booked close to the date: the arrival guide goes now rather than waiting for the daily job
    await sendArrivalGuideIfDue(booking.id).catch((e) => console.error('Arrival guide failed', e))
    // Fresh copy, so the confirmation page can say whether the guide has gone
    return (await readDb()).bookings.find((x) => x.id === booking.id) ?? booking
  }
  return booking
}

/** A Checkout Session ran out without payment: let the dates go */
export async function releaseSession(sessionId: string, bookingId?: string) {
  if (!bookingId) return
  let released = false
  const booking = await mutate((db) => {
    const b = db.bookings.find((x) => x.id === bookingId)
    if (!b || b.stripe?.sessionId !== sessionId || b.status !== 'pending' || b.paid > 0) return b
    released = true
    b.status = 'cancelled'
    b.cancelledAt = nowISO()
    b.updatedAt = nowISO()
    return b
  })
  if (released && booking) {
    await mutate(() => undefined, { action: 'Booking not paid', detail: `${booking.ref}: payment page closed or timed out, dates released` })
    refreshPages()
  }
}

/* ---------- The balance of deposit bookings ---------- */

/** Money still owed on a booking, in pounds */
export const balanceOf = (b: Pick<Booking, 'total' | 'paid'>) => Math.max(0, Math.round((b.total - b.paid) * 100) / 100)

/** The day the balance is taken: a set number of days before check-in (Settings → booking rules) */
export function balanceDueOn(db: Db, b: Booking): ISODate {
  const record = db.stays.find((s) => s.slug === b.staySlug)
  return addDays(b.checkIn, -effectivePolicy(db, record ?? {}).balanceDaysBefore)
}

/** True for a booking whose balance can be taken from the card saved when the deposit was paid */
export const hasSavedCard = (b: Booking) => Boolean(b.stripe?.plan === 'deposit' && b.stripe.customerId && b.stripe.paymentMethodId)

const awaitingBalance = (b: Booking) => hasSavedCard(b) && ['confirmed', 'checked-in'].includes(b.status) && balanceOf(b) > 0

/** Records a balance payment once, however many times Stripe or the guest's browser reports it */
async function recordBalancePaid(bookingId: string, paymentIntentId: string | undefined, amount: number, how: string) {
  let changed = false
  const booking = await mutate((db) => {
    const b = db.bookings.find((x) => x.id === bookingId)
    if (!b?.stripe || !paymentIntentId || b.stripe.balancePaymentIntentId === paymentIntentId) return b
    changed = true
    b.stripe.balancePaymentIntentId = paymentIntentId
    b.stripe.balanceProblem = undefined
    b.paid = Math.round((b.paid + amount) * 100) / 100
    b.payment = paymentStatus(b.paid, b.total)
    b.updatedAt = nowISO()
    return b
  })
  if (changed && booking) {
    await mutate(() => undefined, { action: 'Balance paid', detail: `${booking.ref}: £${amount} ${how}` })
    refreshPages()
    await sendBalancePaidEmail(await readDb(), booking, amount)
    await sendArrivalGuideIfDue(booking.id).catch((e) => console.error('Arrival guide failed', e))
  }
  return booking
}

export type BalanceResult = { ok: boolean; message: string }

/**
 * Takes the balance from the card saved at booking. If the bank declines it or wants the guest
 * to approve it, the guest is emailed a link to pay it themselves, and the admin sees why.
 */
export async function chargeBalance(bookingId: string, trigger: 'daily job' | 'admin'): Promise<BalanceResult> {
  const db = await readDb()
  const b = db.bookings.find((x) => x.id === bookingId)
  if (!b) return { ok: false, message: 'That booking no longer exists.' }
  const amount = balanceOf(b)
  if (amount <= 0) return { ok: false, message: 'Nothing is owed on this booking.' }
  if (!awaitingBalance(b)) return { ok: false, message: 'This booking has no saved card to charge. Record the payment by hand when the guest pays.' }

  try {
    const pi = await stripe().paymentIntents.create(
      {
        amount: pence(amount),
        currency: 'gbp',
        customer: b.stripe!.customerId,
        payment_method: b.stripe!.paymentMethodId,
        // The guest is not here: this is the payment they agreed to when they paid the deposit
        off_session: true,
        confirm: true,
        description: `${b.ref} balance`,
        metadata: { bookingId: b.id, ref: b.ref, kind: 'balance' },
      },
      // The button pressed twice, or the button and the daily job together, cannot charge twice in a day
      { idempotencyKey: `balance-${b.id}-${pence(amount)}-${today()}` },
    )
    if (pi.status !== 'succeeded') throw Object.assign(new Error(`Payment ${pi.status}`), { code: pi.status })
    await mutate((db) => {
      const x = db.bookings.find((y) => y.id === b.id)
      if (x?.stripe) x.stripe.balanceTriedAt = nowISO()
    })
    await recordBalancePaid(b.id, pi.id, amount, `taken from the saved card (${trigger})`)
    return { ok: true, message: `${formatMoney(amount)} taken from the guest’s card.` }
  } catch (e) {
    const err = e as { code?: string; message?: string; decline_code?: string }
    const why =
      err.code === 'authentication_required' || err.code === 'requires_action'
        ? 'The guest’s bank wants them to approve the payment.'
        : err.code === 'card_declined' || err.code === 'expired_card' || err.code === 'insufficient_funds'
          ? `The card was declined (${(err.decline_code ?? err.code).replace(/_/g, ' ')}).`
          : `The payment did not go through (${err.message ?? 'unknown error'}).`
    console.error(`Balance for ${b.ref} failed:`, err.code, err.message)
    const token = b.payToken ?? randomBytes(18).toString('base64url')
    await mutate(
      (db) => {
        const x = db.bookings.find((y) => y.id === b.id)
        if (!x?.stripe) return
        x.payToken = token
        x.stripe.balanceTriedAt = nowISO()
        x.stripe.balanceProblem = why
        x.updatedAt = nowISO()
      },
      { action: 'Balance not taken', detail: `${b.ref}: ${why} Payment link emailed to the guest.` },
    )
    refreshPages()
    await sendBalanceLinkEmail(await readDb(), { ...b, payToken: token }, amount, why)
    return { ok: false, message: `${why} We’ve emailed the guest a link to pay ${formatMoney(amount)} themselves.` }
  }
}

/** Every morning: take each balance that has fallen due. The job tries each booking once. */
export async function runBalanceJob() {
  const db = await readDb()
  const due = db.bookings.filter((b) => awaitingBalance(b) && !b.stripe!.balanceTriedAt && balanceDueOn(db, b) <= today())
  const results: (BalanceResult & { ref: string })[] = []
  for (const b of due) results.push({ ref: b.ref, ...(await chargeBalance(b.id, 'daily job')) })
  return results
}

/** The guest pays the balance on Stripe's page, from the link in their email */
export async function balanceCheckoutUrl(bookingId: string, token: string, origin: string): Promise<{ url: string } | { error: string }> {
  const db = await readDb()
  const b = db.bookings.find((x) => x.id === bookingId)
  if (!b || !b.payToken || b.payToken !== token) return { error: 'This payment link is not valid.' }
  const amount = balanceOf(b)
  if (amount <= 0) return { error: 'Your booking is already paid in full. Thank you!' }
  if (!['confirmed', 'checked-in'].includes(b.status)) return { error: 'This booking is no longer active. Please contact us.' }
  const stayName = db.stays.find((s) => s.slug === b.staySlug)?.name ?? b.staySlug
  const meta = { bookingId: b.id, ref: b.ref, kind: 'balance' }
  const session = await stripe().checkout.sessions.create({
    mode: 'payment',
    ...(b.stripe?.customerId ? { customer: b.stripe.customerId } : { customer_email: b.guest.email }),
    client_reference_id: b.id,
    metadata: meta,
    line_items: [
      { quantity: 1, price_data: { currency: 'gbp', unit_amount: pence(amount), product_data: { name: `${stayName}: balance`, description: `${b.ref} · ${b.checkIn} to ${b.checkOut}` } } },
    ],
    payment_intent_data: { description: `${b.ref} balance`, metadata: meta },
    success_url: `${origin}/pay/${b.id}?t=${token}&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pay/${b.id}?t=${token}`,
  })
  return session.url ? { url: session.url } : { error: 'We could not open the payment page. Please try again.' }
}

/*
 * Refunds through Stripe. A booking can have up to two card payments (the deposit or full
 * payment, then the balance), so the refund is taken from the newest first. Each refund has an
 * idempotency key, so pressing the button twice cannot refund twice.
 */
export async function refundOnline(b: Booking, amount: number): Promise<{ refunded: number; error?: string }> {
  const intents = [b.stripe?.balancePaymentIntentId, b.stripe?.paymentIntentId].filter((x): x is string => Boolean(x))
  let left = pence(amount)
  let done = 0
  for (const id of intents) {
    if (left <= 0) break
    try {
      const pi = await stripe().paymentIntents.retrieve(id, { expand: ['latest_charge'] })
      const charge = pi.latest_charge as Stripe.Charge | null
      const refundable = charge ? charge.amount_captured - charge.amount_refunded : 0
      const take = Math.min(left, refundable)
      if (take <= 0) continue
      await stripe().refunds.create({ payment_intent: id, amount: take, reason: 'requested_by_customer', metadata: { bookingId: b.id, ref: b.ref } }, { idempotencyKey: `refund-${b.id}-${id}-${take}-${pence(b.refunded ?? 0)}` })
      left -= take
      done += take
    } catch (e) {
      console.error('Stripe refund failed', e)
      return { refunded: done / 100, error: e instanceof Stripe.errors.StripeError ? e.message : 'Stripe could not make the refund.' }
    }
  }
  if (left > 0) return { refunded: done / 100, error: `Only ${formatMoney(done / 100)} could be refunded through Stripe.` }
  return { refunded: done / 100 }
}
