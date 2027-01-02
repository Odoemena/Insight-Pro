import type { ISODate } from '../types'

/*
 * Calendar dates as plain YYYY-MM-DD strings. Stays are counted in nights, so a date here
 * never carries a time or time zone; that keeps "14 Nov" meaning 14 Nov for every visitor.
 */

const pad = (n: number) => String(n).padStart(2, '0')

export const toISO = (d: Date): ISODate => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const fromISO = (iso: ISODate) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const isISODate = (v: unknown): v is ISODate => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(fromISO(v).getTime())

export const today = (): ISODate => toISO(new Date())

export const addDays = (iso: ISODate, days: number): ISODate => {
  const d = fromISO(iso)
  d.setDate(d.getDate() + days)
  return toISO(d)
}

/** Whole days from `a` to `b` (negative if b is earlier) */
export const daysBetween = (a: ISODate, b: ISODate) => Math.round((fromISO(b).getTime() - fromISO(a).getTime()) / 86_400_000)

/** Every night of a stay: check-in up to, but not including, check-out */
export function nightsOf(checkIn: ISODate, checkOut: ISODate): ISODate[] {
  const nights: ISODate[] = []
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) nights.push(d)
  return nights
}

const formatters = {
  short: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }),
  medium: new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
  long: new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  month: new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }),
}

/** "14 Nov", "Fri 14 Nov", "Fri 14 Nov 2026", "Friday 14 November 2026" */
export const formatDate = (iso: ISODate, style: 'short' | 'medium' | 'full' | 'long' = 'short') => {
  const d = fromISO(iso)
  // Built from the medium style, because adding the year to it makes Intl put in commas ("Fri, 14 Nov 2026")
  return style === 'full' ? `${formatters.medium.format(d)} ${d.getFullYear()}` : formatters[style].format(d)
}

export const formatMonth = (d: Date) => formatters.month.format(d)

/** "14 – 17 Nov" or "28 Nov – 2 Dec" */
export function formatRange(checkIn: ISODate, checkOut: ISODate) {
  const a = fromISO(checkIn)
  const b = fromISO(checkOut)
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()} – ${formatDate(checkOut)}`
  return `${formatDate(checkIn)} – ${formatDate(checkOut)}`
}

/** Friday and Saturday nights are charged at the weekend rate */
export const isWeekendNight = (iso: ISODate) => {
  const day = fromISO(iso).getDay()
  return day === 5 || day === 6
}
