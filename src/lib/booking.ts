import { site } from '../content/site'
import type { ISODate, Policy, Stay } from '../types'
import { addDays, daysBetween, isWeekendNight, nightsOf, today } from './dates'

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
  if (nights < stay.pricing.minNights) return `${stay.name} has a minimum stay of ${stay.pricing.minNights} nights.`
  if (nightsOf(checkIn, checkOut).some((n) => isNightBooked(stay, n))) return 'Some of those nights are already booked.'
  return null
}

export const isRangeAvailable = (stay: Stay, checkIn: ISODate, checkOut: ISODate) => rangeProblem(stay, checkIn, checkOut) === null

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

const wholePounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 0, maximumFractionDigits: 0 })
const withPence = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', minimumFractionDigits: 2, maximumFractionDigits: 2 })
const money = { format: (n: number) => (Math.abs(n - Math.round(n)) < 0.005 ? wholePounds : withPence).format(n) }

/** "£95" or "£95.50" */
export const formatMoney = (amount: number) => money.format(amount)
