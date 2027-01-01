import { after, connection } from 'next/server'
import type { Booking, Db, Policy, Stay, StayRecord } from '../types'
import { syncStaleCalendars } from './calendarSync'
import { readDb } from './store'

/*
 * What the public site reads. Only live apartments are shown; their booked nights are the
 * bookings that still stand, any dates the admin has blocked, and nights booked on Airbnb
 * (from each property's calendar sync).
 */

/** Bookings in these states still take up the nights */
export const HOLDS_DATES = new Set(['pending', 'confirmed', 'checked-in', 'checked-out'])

/** True if this booking still takes up its nights; an unpaid online hold lapses after its time */
export const holdsDates = (b: Pick<Booking, 'status' | 'holdUntil'>) =>
  HOLDS_DATES.has(b.status) && !(b.status === 'pending' && b.holdUntil && b.holdUntil < new Date().toISOString())

export const effectivePolicy = (db: Pick<Db, 'settings'>, record: Pick<StayRecord, 'policyOverride'>): Policy => ({
  ...db.settings.policy,
  ...Object.fromEntries(Object.entries(record.policyOverride ?? {}).filter(([, v]) => v !== undefined && v !== '')),
})

/** Every taken night range for one apartment, sorted */
export function takenRanges(db: Pick<Db, 'bookings' | 'blocks' | 'stays'>, slug: string, exceptBookingId?: string) {
  return [
    ...db.bookings.filter((b) => b.staySlug === slug && holdsDates(b) && b.id !== exceptBookingId).map((b) => ({ from: b.checkIn, to: b.checkOut })),
    ...db.blocks.filter((b) => b.staySlug === slug).map((b) => ({ from: b.from, to: b.to })),
    ...(db.stays.find((s) => s.slug === slug)?.calendarSync?.ranges ?? []),
  ].sort((a, b) => a.from.localeCompare(b.from))
}

export function toStay(db: Db, record: StayRecord, exceptBookingId?: string): Stay {
  // Everything private (door code, calendar links) is left out: this goes to the browser
  const { status: _s, policyOverride: _p, createdAt: _c, updatedAt: _u, arrivalGuide: _a, calendarSync: _k, ...stay } = record
  return {
    ...stay,
    booked: takenRanges(db, record.slug, exceptBookingId),
    policy: effectivePolicy(db, record),
    reviews: db.reviews
      .filter((r) => r.staySlug === record.slug && r.status === 'published')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(({ name, rating, title, body, stayedOn, reply }) => ({ name, rating, title, body, stayedOn, reply })),
  }
}

/** Reading the store makes the page render on each visit, so admin changes show straight away */
async function db() {
  await connection()
  // After the page is sent, refresh any Airbnb calendar that has not been checked for a while
  after(() => syncStaleCalendars().catch((e) => console.error('Calendar sync failed', e)))
  return readDb()
}

export async function getSettings() {
  return (await db()).settings
}

export async function getStays(): Promise<Stay[]> {
  const d = await db()
  return d.stays.filter((s) => s.status === 'live').map((s) => toStay(d, s))
}

export async function getStay(slug: string): Promise<Stay | undefined> {
  const d = await db()
  const record = d.stays.find((s) => s.slug === slug && s.status === 'live')
  return record && toStay(d, record)
}

/** Combined guest rating across all apartments (weighted by number of reviews), or null */
export function overallRating(stays: Stay[]) {
  const rated = stays.filter((s) => s.rating && s.rating.count > 0)
  const count = rated.reduce((n, s) => n + s.rating!.count, 0)
  if (!count) return null
  const score = rated.reduce((sum, s) => sum + s.rating!.score * s.rating!.count, 0) / count
  return { score: Math.round(score * 100) / 100, count }
}

/** The best published guest reviews across all apartments, for the home page; highest rated first, newest first within a score */
export function featuredReviews(stays: Stay[], limit = 3) {
  return stays
    .flatMap((s) => (s.reviews ?? []).filter((r) => r.rating >= 4 && r.body.trim()).map((r) => ({ ...r, stayName: s.name, staySlug: s.slug })))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, limit)
}
