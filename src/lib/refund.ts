import type { Booking } from '../types'
import { daysBetween, today } from './dates'

/*
 * What the cancellation policy (content/pages.ts) gives back, as a starting point for the admin:
 *   - at least `freeCancellationDays` before check-in: everything paid;
 *   - from then until 7 days before: half the stay, plus the cleaning fee in full;
 *   - within 7 days: the cleaning fee only;
 *   - from check-in: nothing.
 * Never more than was paid and not yet refunded. The admin can change the amount.
 */
export const PARTIAL_REFUND_DAYS = 7

export const refundable = (b: Pick<Booking, 'paid'>) => Math.max(0, Math.round(b.paid * 100) / 100)

export function suggestedRefund(b: Pick<Booking, 'checkIn' | 'total' | 'paid'>, cleaningFee: number, freeCancellationDays: number): { amount: number; reason: string } {
  const max = refundable(b)
  const days = daysBetween(today(), b.checkIn)
  const cleaning = Math.min(cleaningFee, b.total)
  const round = (n: number) => Math.round(Math.min(n, max) * 100) / 100
  if (days <= 0) return { amount: 0, reason: 'The stay has started: unused nights are not refunded.' }
  if (days >= freeCancellationDays) return { amount: round(max), reason: `Free cancellation (${freeCancellationDays}+ days before check-in): full refund.` }
  if (days >= PARTIAL_REFUND_DAYS) return { amount: round(cleaning + (b.total - cleaning) / 2), reason: `${days} days before check-in: half the stay, plus the cleaning fee.` }
  return { amount: round(cleaning), reason: `Within ${PARTIAL_REFUND_DAYS} days of check-in: the cleaning fee only.` }
}
