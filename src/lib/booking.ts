import { site } from '../content/site'
import type { ISODate, Policy, Stay } from '../types'
import { addDays, daysBetween, isWeekendNight, nightsOf, today } from './dates'

/** The arrival guide (address, door code, Wi-Fi) is emailed this many days before check-in */
export const ARRIVAL_GUIDE_DAYS = 3

/** Check-in is close enough that the arrival guide goes out as soon as the stay is paid */
export const arrivesSoon = (checkIn: ISODate) => checkIn <= addDays(today(), ARRIVAL_GUIDE_DAYS)

/*
 * Availability and prices for a stay. The same rules run again on the server when payment
 * starts, so a tampered browser can never book taken dates or change a price.
 */

/** The booking rules for a stay: its own (Settings plus any override) or the built-in defaults */
export const policyOf = (stay?: Pick<Stay, 'policy'>): Policy =>
  stay?.policy ?? {
    checkInFrom: site.checkInFrom,
    checkOutBy: site.checkOutBy,
    depositShare: site.depositShare,
    balanceDaysBefore: site.balanceDaysBefore,
    freeCancellationDays: site.freeCancellationDays,
  }

/** True if the night starting on this date is already taken */
export function isNightBooked(stay: Stay, night: ISODate) {
  return stay.booked.some((b) => night >= b.from && night < b.to)
}

/** Why a check-in/check-out pair cannot be booked, or null if it can */
export function rangeProblem(stay: Stay, checkIn: ISODate, checkOut: ISODate): string | null {
  if (checkIn < today()) return 'Check-in cannot be in the past.'
  const nights = daysBetween(checkIn, checkOut)
  if (nights < 1) return 'Check-out must be after check-in.'
  // Booked nights first: if they are taken, a longer stay would not help
  if (nightsOf(checkIn, checkOut).some((n) => isNightBooked(stay, n))) return 'Some of those nights are already booked.'
  if (nights < stay.pricing.minNights) return `${stay.name} has a minimum stay of ${stay.pricing.minNights} nights.`
  return null
}

export type StayIssue =
  /** The nights asked for are free, but the stay is shorter than the apartment's minimum */
  | { kind: 'min-nights'; minNights: number; /** Check-out that meets the minimum, when those nights are free too */ extendTo?: ISODate }
  | { kind: 'booked' | 'other'; message: string }

/**
 * Like rangeProblem, but says what kind of problem it is, so a guest is told "2-night minimum"
 * rather than "unavailable" when the apartment is actually free.
 */
export function stayIssue(stay: Stay, checkIn: ISODate, checkOut: ISODate): StayIssue | null {
  const problem = rangeProblem(stay, checkIn, checkOut)
  if (!problem) return null
  const nights = daysBetween(checkIn, checkOut)
  if (checkIn < today() || nights < 1) return { kind: 'other', message: problem }
  if (nightsOf(checkIn, checkOut).some((n) => isNightBooked(stay, n))) return { kind: 'booked', message: 'Some of those nights are already booked.' }
  const minNights = stay.pricing.minNights
  const extendTo = addDays(checkIn, minNights)
  return { kind: 'min-nights', minNights, extendTo: isRangeAvailable(stay, checkIn, extendTo) ? extendTo : undefined }
}

export const isRangeAvailable =(stay: Stay, checkIn: ISODate, checkOut: ISODate) => rangeProblem(stay, checkIn, checkOut) === null

/**
 * The latest date a guest can check out, for a given check-in: the stay runs until the next
 * booked night (that guest can still check out on the morning the next one arrives).
 */
export function lastCheckOut(stay: Stay, checkIn: ISODate, horizonDays = 365): ISODate {
  const end = addDays(checkIn, horizonDays)
  for (let d = checkIn; d < end; d = addDays(d, 1)) if (isNightBooked(stay, d)) return d
  return end
}

export function nightlyRate(stay: Stay, night: ISODate) {
  const season = [...(stay.pricing.seasons ?? [])].reverse().find((s) => night >= s.from && night <= s.to)
  if (season) return season.nightly
  return isWeekendNight(night) ? (stay.pricing.weekend ?? stay.pricing.nightly) : stay.pricing.nightly
}

export type Quote = {
  nights: number
  /** Each night with its price, grouped by rate for display */
  lines: { rate: number; count: number }[]
  accommodation: number
  cleaningFee: number
  total: number
  /** Paid now when the guest chooses the deposit option */
  deposit: number
  /** Deposits are only offered when the balance falls due before arrival */
  depositAllowed: boolean
  balanceDue: ISODate
}

export function quote(stay: Stay, checkIn: ISODate, checkOut: ISODate): Quote {
  const nights = nightsOf(checkIn, checkOut)
  const rates = nights.map((n) => nightlyRate(stay, n))
  const lines: Quote['lines'] = []
  for (const rate of rates) {
    const line = lines.find((l) => l.rate === rate)
    if (line) line.count++
    else lines.push({ rate, count: 1 })
  }
  lines.sort((a, b) => a.rate - b.rate)
  const accommodation = rates.reduce((a, b) => a + b, 0)
  const total = accommodation + stay.pricing.cleaningFee
  const policy = policyOf(stay)
  const balanceDue = addDays(checkIn, -policy.balanceDaysBefore)
  return {
    nights: nights.length,
    lines,
    accommodation,
    cleaningFee: stay.pricing.cleaningFee,
    total,
    deposit: Math.round(total * policy.depositShare * 100) / 100,
    depositAllowed: balanceDue > today(),
    balanceDue,
  }
}

/** Last day to cancel for a full refund, or null if that has already passed */
export function freeCancellationUntil(checkIn: ISODate, stay?: Pick<Stay, 'policy'>): ISODate | null {
  const until = addDays(checkIn, -policyOf(stay).freeCancellationDays)
  return until >= today() ? until : null
}

/** The lowest nightly price, for "from £95" */
export const fromPrice = (stay: Stay) => Math.min(stay.pricing.nightly, stay.pricing.weekend ?? Infinity, ...(stay.pricing.seasons ?? []).map((s) => s.nightly))

/** The one-off cleaning fee, shown next to every per-night price so the headline price hides nothing ("+ £40 cleaning") */
export const cleaningNote = (stay: Stay) => (stay.pricing.cleaningFee > 0 ? `+ ${formatMoney(stay.pricing.cleaningFee)} cleaning` : '')

const wholePounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 0, maximumFractionDigits: 0 })
const withPence = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const money = { format: (n: number) => (Math.abs(n - Math.round(n)) < 0.005 ? wholePounds : withPence).format(n) }

/** "£95" or "£95.50" */
export const formatMoney = (amount: number) => money.format(amount)

/**
 * The first date, from tonight, on which a stay of the minimum length can start, or null if there
 * is none within `horizonDays`. Lets a card without dates say when the apartment is next free.
 */
export function nextAvailable(stay: Stay, horizonDays = 365): ISODate | null {
  const start = today()
  for (let i = 0; i < horizonDays; i++) {
    const night = addDays(start, i)
    if (isRangeAvailable(stay, night, addDays(night, stay.pricing.minNights))) return night
  }
  return null
}

/** "Available tonight", "Available tomorrow", "Next free 12 Dec" or "Fully booked", for cards without dates */
export function availabilityNote(stay: Stay): { label: string; free: boolean } {
  const next = nextAvailable(stay)
  if (!next) return { label: 'Fully booked', free: false }
  if (next === today()) return { label: 'Available tonight', free: true }
  if (next === addDays(today(), 1)) return { label: 'Available tomorrow', free: true }
  return { label: `Next free ${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(`${next}T12:00:00`))}`, free: false }
}
