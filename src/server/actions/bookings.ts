'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { quote } from '../../lib/booking'
import { daysBetween, formatRange } from '../../lib/dates'
import { promoDiscount, promoProblem } from '../../lib/promo'
import type { Booking, BookingSource, BookingStatus, Db, PaymentStatus } from '../../types'
import type { ActionState } from '../actionState'
import { bool, clash, dateRangeError, money, num, refreshAll, str } from '../admin'
import { requireAdmin } from '../auth'
import { toStay } from '../public'
import { mutate, newId, nowISO, readDb } from '../store'
import { sendCancellationEmail } from '../email'
import { sendArrivalGuide } from '../jobs'
import { chargeBalance, refundOnline, stripeConfigured } from '../stripe'
import { refundable } from '../../lib/refund'

const STATUSES: BookingStatus[] = ['pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled', 'no-show']
const SOURCES: BookingSource[] = ['direct', 'phone', 'airbnb', 'booking.com', 'other']

const guestSchema = z.object({
  firstName: z.string().min(1, 'Add the guest’s first name').max(60),
  lastName: z.string().min(1, 'Add the guest’s last name').max(60),
  email: z.union([z.email('Check the email address'), z.literal('')]),
  phone: z.string().max(30),
})

/** Paid amount → payment status */
const paymentStatus = (paid: number, total: number): PaymentStatus => (paid <= 0 ? 'unpaid' : paid >= total - 0.005 ? 'paid' : 'deposit')

const label = (db: Db, b: Pick<Booking, 'ref' | 'staySlug' | 'checkIn' | 'checkOut'>) =>
  `${b.ref} · ${db.stays.find((s) => s.slug === b.staySlug)?.name ?? b.staySlug} · ${formatRange(b.checkIn, b.checkOut)}`

/**
 * Checks the dates and works out the price. Shared by new bookings and edits.
 * Returns an error message, or the price parts.
 */
function price(db: Db, fd: FormData, existing?: Booking) {
  const exceptId = existing?.id
  const staySlug = str(fd, 'staySlug')
  const checkIn = str(fd, 'checkIn')
  const checkOut = str(fd, 'checkOut')
  const guests = num(fd, 'guests') ?? 1
  const record = db.stays.find((s) => s.slug === staySlug)
  if (!record) return { error: 'Choose a property.' }
  const dates = dateRangeError(checkIn, checkOut)
  if (dates) return { error: dates }
  if (!Number.isInteger(guests) || guests < 1) return { error: 'Add the number of guests.' }
  if (guests > record.guests && !bool(fd, 'override')) return { error: `${record.name} sleeps up to ${record.guests}. Tick “Override the rules” to book more.` }
  const taken = clash(db, staySlug, checkIn, checkOut, exceptId)
  if (taken) return { error: `Those dates clash with another booking or blocked dates (${formatRange(taken.from, taken.to)}).` }
  if (daysBetween(checkIn, checkOut) < record.pricing.minNights && !bool(fd, 'override'))
    return { error: `${record.name} has a minimum stay of ${record.pricing.minNights} nights. Tick “Override the rules” to allow a shorter stay.` }

  const quotedTotal = quote({ ...toStay(db, record), booked: [] }, checkIn, checkOut).total
  const code = str(fd, 'promoCode').toUpperCase()
  let discount = 0
  if (code && existing && code === existing.promoCode) {
    // Already applied when the booking was made: keep it, even if the code has since expired
    const promo = db.promos.find((p) => p.code === code)
    discount = promo ? promoDiscount(promo, quotedTotal) : (existing.discount ?? 0)
  } else if (code) {
    const promo = db.promos.find((p) => p.code === code)
    if (!promo) return { error: `There is no promo code “${code}”.` }
    const problem = promoProblem(promo, staySlug, checkIn, checkOut)
    if (problem) return { error: problem }
    discount = promoDiscount(promo, quotedTotal)
  }
  const override = num(fd, 'totalOverride')
  if (override !== undefined && (isNaN(override) || override < 0)) return { error: 'The total must be a number of pounds.' }
  const total = override !== undefined ? money(override) : money(quotedTotal - discount)
  return { staySlug, checkIn, checkOut, guests, quotedTotal, total, discount, code, priceOverridden: override !== undefined }
}

export async function createBooking(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const guest = guestSchema.safeParse({ firstName: str(fd, 'firstName'), lastName: str(fd, 'lastName'), email: str(fd, 'email'), phone: str(fd, 'phone') })
  if (!guest.success) return { error: guest.error.issues[0].message }
  const status = str(fd, 'status') as BookingStatus
  const source = str(fd, 'source') as BookingSource
  if (!STATUSES.includes(status) || !SOURCES.includes(source)) return { error: 'Choose a status and source.' }

  const db = await readDb()
  const p = price(db, fd)
  if ('error' in p) return { error: p.error }
  const paid = money(num(fd, 'paid') ?? 0)
  if (isNaN(paid) || paid < 0) return { error: 'The amount paid must be a number of pounds.' }

  const id = await mutate(
    (db) => {
      // Check again inside the save, in case another booking landed in the meantime
      if (clash(db, p.staySlug, p.checkIn, p.checkOut)) throw new Error('clash')
      const now = nowISO()
      const booking: Booking = {
        id: newId(),
        ref: `IP-${db.nextRef++}`,
        staySlug: p.staySlug,
        checkIn: p.checkIn,
        checkOut: p.checkOut,
        guests: p.guests,
        guest: guest.data,
        source,
        status,
        payment: paymentStatus(paid, p.total),
        total: p.total,
        paid,
        quotedTotal: p.quotedTotal,
        priceOverridden: p.priceOverridden || undefined,
        promoCode: p.code || undefined,
        discount: p.discount || undefined,
        arrival: str(fd, 'arrival') || undefined,
        guestNotes: str(fd, 'guestNotes') || undefined,
        notes: str(fd, 'notes') || undefined,
        createdAt: now,
        updatedAt: now,
      }
      if (p.code) {
        const promo = db.promos.find((x) => x.code === p.code)
        if (promo) promo.uses++
      }
      db.bookings.unshift(booking)
      return booking.id
    },
    { action: 'Booking added', detail: `${guest.data.firstName} ${guest.data.lastName}, ${p.checkIn} to ${p.checkOut}` },
  ).catch((e: Error) => (e.message === 'clash' ? null : Promise.reject(e)))
  if (!id) return { error: 'Those dates were just taken by another booking.' }
  refreshAll()
  redirect(`/admin/bookings/${id}`)
}

export async function updateBooking(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const guest = guestSchema.safeParse({ firstName: str(fd, 'firstName'), lastName: str(fd, 'lastName'), email: str(fd, 'email'), phone: str(fd, 'phone') })
  if (!guest.success) return { error: guest.error.issues[0].message }
  const source = str(fd, 'source') as BookingSource
  if (!SOURCES.includes(source)) return { error: 'Choose a source.' }

  const db = await readDb()
  const current = db.bookings.find((b) => b.id === id)
  if (!current) return { error: 'That booking no longer exists.' }
  const p = price(db, fd, current)
  if ('error' in p) return { error: p.error }

  await mutate(
    (db) => {
      const b = db.bookings.find((x) => x.id === id)
      if (!b) return
      if (p.code && p.code !== b.promoCode) {
        const promo = db.promos.find((x) => x.code === p.code)
        if (promo) promo.uses++
      }
      Object.assign(b, {
        staySlug: p.staySlug,
        checkIn: p.checkIn,
        checkOut: p.checkOut,
        guests: p.guests,
        guest: guest.data,
        source,
        total: p.total,
        quotedTotal: p.quotedTotal,
        priceOverridden: p.priceOverridden || undefined,
        promoCode: p.code || undefined,
        discount: p.discount || undefined,
        payment: b.payment === 'refunded' ? 'refunded' : paymentStatus(b.paid, p.total),
        arrival: str(fd, 'arrival') || undefined,
        guestNotes: str(fd, 'guestNotes') || undefined,
        notes: str(fd, 'notes') || undefined,
        updatedAt: nowISO(),
      })
    },
    { action: 'Booking changed', detail: label(db, { ...current, ...p }) },
  )
  refreshAll()
  return { ok: true, message: 'Booking saved.' }
}

export async function setBookingStatus(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const status = str(fd, 'status') as BookingStatus
  if (!STATUSES.includes(status)) return { error: 'Unknown status.' }
  const db = await readDb()
  const current = db.bookings.find((b) => b.id === id)
  if (!current) return { error: 'That booking no longer exists.' }
  // Bringing a cancelled booking back needs its dates to be free again
  if (['cancelled', 'no-show'].includes(current.status) && !['cancelled', 'no-show'].includes(status) && clash(db, current.staySlug, current.checkIn, current.checkOut, id))
    return { error: 'Those dates have been taken since, so this booking cannot be restored.' }

  await mutate(
    (db) => {
      const b = db.bookings.find((x) => x.id === id)
      if (!b) return
      b.status = status
      b.cancelledAt = status === 'cancelled' ? nowISO() : undefined
      b.updatedAt = nowISO()
    },
    { action: 'Booking status', detail: `${label(db, current)} → ${status}` },
  )
  refreshAll()
  return { ok: true, message: 'Status updated.' }
}

export async function recordPayment(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const kind = str(fd, 'kind')
  const amount = num(fd, 'amount') ?? 0
  const db = await readDb()
  const current = db.bookings.find((b) => b.id === id)
  if (!current) return { error: 'That booking no longer exists.' }
  if (kind !== 'refund' && kind !== 'full' && (isNaN(amount) || amount <= 0)) return { error: 'Enter an amount in pounds.' }

  let detail = ''
  await mutate(
    (db) => {
      const b = db.bookings.find((x) => x.id === id)
      if (!b) return
      if (kind === 'refund') {
        detail = `Refunded £${b.paid}`
        b.paid = 0
        b.payment = 'refunded'
      } else if (kind === 'full') {
        detail = `Marked paid in full (£${b.total})`
        b.paid = b.total
        b.payment = 'paid'
      } else {
        b.paid = money(b.paid + amount)
        b.payment = paymentStatus(b.paid, b.total)
        detail = `Payment of £${amount} recorded`
      }
      b.updatedAt = nowISO()
    },
    { action: 'Payment', detail: `${current.ref}: ${kind === 'refund' ? `Refunded £${current.paid}` : kind === 'full' ? 'Paid in full' : `£${amount} received`}` },
  )
  refreshAll()
  return { ok: true, message: detail || 'Payment saved.' }
}

export async function deleteBooking(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const db = await readDb()
  const current = db.bookings.find((b) => b.id === id)
  if (!current) return { error: 'That booking no longer exists.' }
  await mutate(
    (db) => {
      db.bookings = db.bookings.filter((b) => b.id !== id)
    },
    { action: 'Booking deleted', detail: label(db, current) },
  )
  refreshAll()
  redirect('/admin/bookings')
}

export async function chargeBalanceNow(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const result = await chargeBalance(str(fd, 'id'), 'admin')
  refreshAll()
  return result.ok ? { ok: true, message: result.message } : { error: result.message }
}

/**
 * Cancels a booking and gives money back: through Stripe for online payments (straight to the
 * guest's card), or recorded only for payments taken another way. Optionally emails the guest.
 * On an already-cancelled booking it refunds more without emailing again.
 */
export async function cancelAndRefund(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const amount = money(num(fd, 'amount') ?? 0)
  const notify = bool(fd, 'notify')
  const db = await readDb()
  const current = db.bookings.find((b) => b.id === id)
  if (!current) return { error: 'That booking no longer exists.' }
  if (['checked-out'].includes(current.status)) return { error: 'This stay is finished, so it cannot be cancelled.' }
  if (isNaN(amount) || amount < 0) return { error: 'Enter the refund in pounds (0 for none).' }
  if (amount > refundable(current) + 0.001) return { error: `The most that can be refunded is £${refundable(current)}.` }
  const alreadyCancelled = current.status === 'cancelled'
  if (alreadyCancelled && amount === 0) return { error: 'Enter an amount to refund.' }

  // Online payments go back through Stripe; anything else is only recorded
  const online = Boolean(current.stripe?.paymentIntentId)
  let refunded = amount
  let problem: string | undefined
  if (amount > 0 && online) {
    if (!stripeConfigured()) return { error: 'Stripe is not set up, so the refund cannot be made online.' }
    const r = await refundOnline(current, amount)
    refunded = r.refunded
    problem = r.error
  }

  // A failed refund leaves the booking as it was (apart from any part that did go through), so it can be tried again
  const cancelNow = !alreadyCancelled && !problem
  await mutate(
    (db) => {
      const b = db.bookings.find((x) => x.id === id)
      if (!b) return
      if (refunded > 0) {
        b.refunded = money((b.refunded ?? 0) + refunded)
        b.paid = money(Math.max(0, b.paid - refunded))
        b.payment = b.paid <= 0 ? 'refunded' : paymentStatus(b.paid, b.total)
      }
      if (cancelNow) {
        b.status = 'cancelled'
        b.cancelledAt = nowISO()
        b.holdUntil = undefined
      }
      b.updatedAt = nowISO()
    },
    {
      action: cancelNow ? 'Booking cancelled' : 'Refund',
      detail: `${label(db, current)} · refund £${refunded}${online && refunded > 0 ? ' through Stripe' : refunded > 0 ? ' (recorded)' : ''}${problem ? ` · problem: ${problem}` : ''}`,
    },
  )
  if (cancelNow && notify && current.guest.email) await sendCancellationEmail(await readDb(), current, { amount: refunded, online })
  refreshAll()

  if (problem) return { error: `${refunded > 0 ? `£${refunded} was refunded, but ` : ''}${problem} The booking has not been cancelled; try again or refund the rest in Stripe.` }
  const how = refunded === 0 ? 'No refund.' : online ? `£${refunded} refunded to the guest’s card.` : `£${refunded} refund recorded: pay it back to the guest yourself.`
  return { ok: true, message: `${cancelNow ? 'Booking cancelled. ' : ''}${how}${cancelNow && notify && current.guest.email ? ' The guest has been emailed.' : ''}` }
}

/** "Send arrival guide" (or send it again) from the booking page */
export async function sendArrivalGuideNow(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const result = await sendArrivalGuide(str(fd, 'id'), 'admin')
  refreshAll()
  return result.ok ? { ok: true, message: result.message } : { error: result.message }
}
