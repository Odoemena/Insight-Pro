import type { ISODate, Promo } from '../types'
import { daysBetween, today } from './dates'

/** Why a promo code cannot be used for this stay, or null if it can */
export function promoProblem(promo: Promo, staySlug: string, checkIn: ISODate, checkOut: ISODate): string | null {
  if (!promo.active) return 'That code is switched off.'
  if (promo.validFrom && today() < promo.validFrom) return 'That code is not valid yet.'
  if (promo.validTo && today() > promo.validTo) return 'That code has expired.'
  if (promo.maxUses && promo.uses >= promo.maxUses) return 'That code has been used up.'
  if (promo.staySlugs.length && !promo.staySlugs.includes(staySlug)) return 'That code is not valid for this apartment.'
  if (promo.minNights && daysBetween(checkIn, checkOut) < promo.minNights) return `That code needs a stay of at least ${promo.minNights} nights.`
  return null
}

/** Pounds off a total, never more than the total */
export function promoDiscount(promo: Pick<Promo, 'kind' | 'value'>, total: number) {
  const off = promo.kind === 'percent' ? (total * promo.value) / 100 : promo.value
  return Math.min(total, Math.round(off * 100) / 100)
}

export const describePromo = (p: Pick<Promo, 'kind' | 'value'>) => (p.kind === 'percent' ? `${p.value}% off` : `£${p.value} off`)
