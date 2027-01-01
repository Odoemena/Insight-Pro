import { addDays, daysBetween, toISO } from '../lib/dates'
import type { Booking, Db, ISODate } from '../types'

/*
 * Figures for the dashboard. Revenue is counted by night: a booking that runs across two
 * months counts towards each month for the nights spent in it.
 */

const COUNTS = new Set(['pending', 'confirmed', 'checked-in', 'checked-out'])
export const isLive = (b: Booking) => COUNTS.has(b.status)

/** Nights of a booking that fall in [from, to) */
export function nightsWithin(b: Pick<Booking, 'checkIn' | 'checkOut'>, from: ISODate, to: ISODate) {
  const start = b.checkIn > from ? b.checkIn : from
  const end = b.checkOut < to ? b.checkOut : to
  return Math.max(0, daysBetween(start, end))
}

export function monthBounds(offset = 0) {
  const d = new Date()
  const start = new Date(d.getFullYear(), d.getMonth() + offset, 1)
  const end = new Date(d.getFullYear(), d.getMonth() + offset + 1, 1)
  return { from: toISO(start), to: toISO(end), label: new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(start) }
}

/** Revenue, booked nights and occupancy for [from, to), overall and per property */
export function periodReport(db: Db, from: ISODate, to: ISODate) {
  const days = daysBetween(from, to)
  const live = db.stays.filter((s) => s.status === 'live')
  const rows = db.stays.map((s) => {
    let nights = 0
    let revenue = 0
    for (const b of db.bookings) {
      if (b.staySlug !== s.slug || !isLive(b)) continue
      const n = nightsWithin(b, from, to)
      if (!n) continue
      nights += n
      revenue += (b.total * n) / Math.max(1, daysBetween(b.checkIn, b.checkOut))
    }
    return { slug: s.slug, name: s.name, live: s.status === 'live', nights, revenue: Math.round(revenue * 100) / 100, occupancy: days ? nights / days : 0 }
  })
  const nights = rows.filter((r) => r.live).reduce((n, r) => n + r.nights, 0)
  return {
    rows,
    revenue: Math.round(rows.reduce((n, r) => n + r.revenue, 0) * 100) / 100,
    nights,
    occupancy: live.length && days ? nights / (live.length * days) : 0,
    adr: nights ? rows.reduce((n, r) => n + r.revenue, 0) / Math.max(1, rows.reduce((n, r) => n + r.nights, 0)) : 0,
  }
}

export function todayLists(db: Db, today: ISODate) {
  const live = db.bookings.filter(isLive)
  return {
    arrivals: live.filter((b) => b.checkIn === today),
    departures: live.filter((b) => b.checkOut === today),
    inHouse: live.filter((b) => b.checkIn <= today && b.checkOut > today),
    upcoming: live.filter((b) => b.checkIn > today && b.checkIn <= addDays(today, 14)).sort((a, b) => a.checkIn.localeCompare(b.checkIn)),
    /** Money still owed on bookings that have not finished */
    owed: live.filter((b) => b.checkOut >= today && b.payment !== 'refunded' && b.total - b.paid > 0.005).sort((a, b) => a.checkIn.localeCompare(b.checkIn)),
  }
}

export const percent = (n: number) => `${Math.round(n * 100)}%`

/* ---------- Periods for the dashboard's month and year picker ---------- */

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
/** The first year the dashboard offers: when the business started taking direct bookings */
export const FIRST_YEAR = 2026

/** A calendar month (0 = January) or, with `month` null, the whole year */
export function periodBounds(year: number, month: number | null) {
  const start = new Date(year, month ?? 0, 1)
  const end = month === null ? new Date(year + 1, 0, 1) : new Date(year, month + 1, 1)
  return { from: toISO(start), to: toISO(end), label: month === null ? String(year) : `${MONTH_NAMES[month]} ${year}` }
}

/** The period before: last month, or last year */
export function previousPeriod(year: number, month: number | null): [number, number | null] {
  if (month === null) return [year - 1, null]
  return month === 0 ? [year - 1, 11] : [year, month - 1]
}

/** Years to offer, newest first: from FIRST_YEAR (or the earliest booking) to this year (or the latest booking) */
export function reportYears(db: Db) {
  const years = db.bookings.filter(isLive).map((b) => Number(b.checkIn.slice(0, 4)))
  const last = Math.max(new Date().getFullYear(), ...years)
  const first = Math.min(FIRST_YEAR, ...years)
  return Array.from({ length: last - first + 1 }, (_, i) => last - i)
}

/** Each month of a year: nights, occupancy and revenue */
export function monthlyBreakdown(db: Db, year: number) {
  return MONTH_NAMES.map((name, month) => {
    const p = periodBounds(year, month)
    const r = periodReport(db, p.from, p.to)
    return { month, name, nights: r.nights, occupancy: r.occupancy, revenue: r.revenue }
  })
}
