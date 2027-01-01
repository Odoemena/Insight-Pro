import { ARRIVAL_GUIDE_DAYS, arrivesSoon } from '../lib/booking'
import { addDays, today } from '../lib/dates'
import type { Booking, Db } from '../types'
import { sendArrivalGuideEmail, sendReviewRequestEmail } from './email'
import { mutate, nowISO, readDb } from './store'

/*
 * Guest emails sent on a schedule (run by the daily job, /api/cron/daily):
 *   - the arrival guide, about 3 days before check-in, once the stay is paid in full;
 *   - a review request, the day after check-out.
 * Each is sent once per booking. The admin can also send the arrival guide by hand.
 */

export { ARRIVAL_GUIDE_DAYS }
/** Stays that ended longer ago than this are not asked for a review */
const REVIEW_WINDOW_DAYS = 14

const owes = (b: Booking) => b.total - b.paid > 0.005

/** True when the property's arrival guide has what a guest needs to get in */
export const guideReady = (db: Db, slug: string) => {
  const g = db.stays.find((s) => s.slug === slug)?.arrivalGuide
  return !!(g?.address && g.doorCode)
}

/** Why this booking's arrival guide can't be sent yet, or null when it can */
export function arrivalGuideProblem(db: Db, b: Booking): string | null {
  if (!['confirmed', 'checked-in'].includes(b.status)) return 'Only for confirmed bookings.'
  if (!b.guest.email) return 'The guest has no email address.'
  if (!guideReady(db, b.staySlug)) return 'Add the address and door code under the property’s “Arrival guide” first.'
  if (owes(b)) return 'Sent once the booking is paid in full.'
  return null
}

/** True when the guide should go out today: ready, not sent, and check-in is within 3 days */
const guideDue = (db: Db, b: Booking) =>
  !b.arrivalGuideSentAt && !arrivalGuideProblem(db, b) && arrivesSoon(b.checkIn) && b.checkOut > today()

/** Sends one booking's arrival guide now (also used for "Send again" in the admin) */
export async function sendArrivalGuide(id: string, by: 'daily job' | 'admin' | 'payment'): Promise<{ ok: boolean; message: string }> {
  const db = await readDb()
  const b = db.bookings.find((x) => x.id === id)
  if (!b) return { ok: false, message: 'That booking no longer exists.' }
  const problem = arrivalGuideProblem(db, b)
  if (problem) return { ok: false, message: problem }
  const guide = db.stays.find((s) => s.slug === b.staySlug)!.arrivalGuide!
  const sent = await sendArrivalGuideEmail(db, b, guide)
  if (!sent) return { ok: false, message: 'The email could not be sent. Check the email settings (Resend) and try again.' }
  await mutate(
    (db) => {
      const x = db.bookings.find((y) => y.id === id)
      if (x) x.arrivalGuideSentAt = nowISO()
    },
    { action: 'Arrival guide sent', detail: `${b.ref} to ${b.guest.email} (${by})` },
  )
  return { ok: true, message: `Arrival guide sent to ${b.guest.email}.` }
}

/** Right after a payment: if check-in is close, the guide goes straight away */
export async function sendArrivalGuideIfDue(id: string) {
  const db = await readDb()
  const b = db.bookings.find((x) => x.id === id)
  if (b && guideDue(db, b)) await sendArrivalGuide(id, 'payment')
}

export async function sendDueArrivalGuides() {
  const db = await readDb()
  const due = db.bookings.filter((b) => guideDue(db, b))
  const results: Record<string, string> = {}
  for (const b of due) results[b.ref] = (await sendArrivalGuide(b.id, 'daily job')).message
  return results
}

/** The day after check-out, ask direct guests for a review (Airbnb asks its own guests) */
export async function requestDueReviews() {
  const db = await readDb()
  const now = today()
  const due = db.bookings.filter(
    (b) =>
      ['confirmed', 'checked-in', 'checked-out'].includes(b.status) &&
      ['direct', 'phone', 'other'].includes(b.source) &&
      b.guest.email &&
      !b.reviewRequestedAt &&
      !b.reviewedAt &&
      b.checkOut < now &&
      b.checkOut >= addDays(now, -REVIEW_WINDOW_DAYS),
  )
  const results: Record<string, string> = {}
  for (const b of due) {
    // The secret for the review link is saved first, so the link in the email always works
    const token = b.reviewToken ?? crypto.randomUUID().replace(/-/g, '')
    if (!b.reviewToken) {
      await mutate((db) => {
        const x = db.bookings.find((y) => y.id === b.id)
        if (x && !x.reviewToken) x.reviewToken = token
      })
    }
    const sent = await sendReviewRequestEmail(db, { ...b, reviewToken: token })
    if (sent) {
      await mutate(
        (db) => {
          const x = db.bookings.find((y) => y.id === b.id)
          if (x) x.reviewRequestedAt = nowISO()
        },
        { action: 'Review requested', detail: `${b.ref} (${b.guest.email})` },
      )
    }
    results[b.ref] = sent ? 'Review request sent' : 'Email not sent (check Resend)'
  }
  return results
}
