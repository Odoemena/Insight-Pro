'use client'

import { useCallback, useRef, useState } from 'react'
import { CalendarCheck, CalendarDays, ChevronDown, ShieldCheck, Star, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { formatMoney, freeCancellationUntil, cleaningNote, fromPrice, policyOf, quote, rangeProblem } from '../../lib/booking'
import { formatDate } from '../../lib/dates'
import { searchString } from '../../lib/search'
import type { Stay } from '../../types'
import { DateRangeCalendar, type Range } from './DateRangeCalendar'
import { GuestStepper } from './GuestStepper'
import { Popover } from './Popover'
import { PriceBreakdown } from './PriceBreakdown'

type Props = {
  stay: Stay
  range: Range
  onRange: (r: Range) => void
  guests: number
  onGuests: (n: number) => void
}

export function BookingCard({ stay, range, onRange, guests, onGuests }: Props) {
  const router = useRouter()
  const [open, setOpen] = useState<'checkIn' | 'checkOut' | 'guests' | null>(null)
  const datesRef = useRef<HTMLDivElement>(null)
  const guestsRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(null), [])

  const { checkIn, checkOut } = range
  const problem = checkIn && checkOut ? rangeProblem(stay, checkIn, checkOut) : null
  const q = checkIn && checkOut && !problem ? quote(stay, checkIn, checkOut) : null
  const freeUntil = q ? freeCancellationUntil(checkIn!, stay) : null

  const reserve = () => {
    if (!q) return setOpen(checkIn ? 'checkOut' : 'checkIn')
    router.push(`/book/${stay.slug}${searchString({ checkIn, checkOut, guests })}`)
  }

  // Check-out needs a check-in first
  const dateField = open === 'checkOut' && !checkIn ? 'checkIn' : open
  const field = 'w-full px-4 py-2.5 text-left transition-colors hover:bg-surface'
  const label = 'flex items-center gap-1.5 text-[0.7rem] font-bold tracking-wide text-ink uppercase'

  return (
    <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_8px_28px_-12px_rgb(16_27_55/0.25)] sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <p>
          {q ? (
            <>
              <span className="text-2xl font-extrabold text-ink">{formatMoney(q.total)}</span> <span className="text-muted">for {q.nights} nights</span>
            </>
          ) : (
            <>
              <span className="text-muted">from</span> <span className="text-2xl font-extrabold text-ink">{formatMoney(fromPrice(stay))}</span> <span className="text-muted">/ night</span>
              <span className="block text-sm text-muted">{cleaningNote(stay)}</span>
            </>
          )}
        </p>
        {stay.rating && (
          <span className="inline-flex items-center gap-1 text-sm font-bold text-ink">
            <Star className="h-4 w-4 fill-gold text-gold" /> {stay.rating.score.toFixed(1)}
          </span>
        )}
      </div>

      <div className="mt-4 rounded-2xl border border-line-strong">
        <div ref={datesRef} className="relative grid grid-cols-2 border-b border-line-strong">
          <button
            type="button"
            className={`${field} rounded-tl-xl border-r border-line-strong ${dateField === 'checkIn' ? 'bg-surface' : ''}`}
            onClick={() => setOpen(open === 'checkIn' ? null : 'checkIn')}
            aria-expanded={dateField === 'checkIn'}
          >
            <span className={label}>
              <CalendarDays className="h-3.5 w-3.5 text-coral" /> Check-in
            </span>
            <span className={`mt-0.5 block text-sm ${checkIn ? 'font-semibold text-ink' : 'text-muted'}`}>{checkIn ? formatDate(checkIn, 'medium') : 'Add date'}</span>
          </button>
          <button
            type="button"
            className={`${field} rounded-tr-xl ${dateField === 'checkOut' ? 'bg-surface' : ''}`}
            onClick={() => setOpen(open === 'checkOut' ? null : 'checkOut')}
            aria-expanded={dateField === 'checkOut'}
          >
            <span className={label}>
              <CalendarDays className="h-3.5 w-3.5 text-coral" /> Check-out
            </span>
            <span className={`mt-0.5 block text-sm ${checkOut ? 'font-semibold text-ink' : 'text-muted'}`}>{checkOut ? formatDate(checkOut, 'medium') : 'Add date'}</span>
          </button>
          {/* Each field picks only its own date, one month at a time */}
          <Popover
            open={dateField === 'checkIn' || dateField === 'checkOut'}
            onClose={close}
            anchor={datesRef}
            title={dateField === 'checkOut' ? 'Check-out date' : 'Check-in date'}
            align="right"
            className="w-[380px] max-w-[calc(100vw-2.5rem)]"
          >
            <DateRangeCalendar
              key={dateField ?? ''}
              stay={stay}
              value={range}
              onChange={onRange}
              months={1}
              field={dateField === 'checkOut' ? 'checkOut' : 'checkIn'}
              onPicked={close}
              onDone={close}
            />
          </Popover>
        </div>
        <div ref={guestsRef} className="relative">
          <button type="button" className={`${field} flex items-center justify-between rounded-b-xl`} onClick={() => setOpen(open === 'guests' ? null : 'guests')} aria-expanded={open === 'guests'}>
            <span>
              <span className={label}>
                <Users className="h-3.5 w-3.5 text-coral" /> Guests
              </span>
              <span className="mt-0.5 block text-sm font-semibold text-ink">
                {guests} {guests === 1 ? 'guest' : 'guests'}
              </span>
            </span>
            <ChevronDown className="h-5 w-5 text-muted" />
          </button>
          <Popover open={open === 'guests'} onClose={close} anchor={guestsRef} title="Guests" align="right" className="w-[340px]">
            <GuestStepper value={guests} onChange={onGuests} max={stay.guests} />
            <p className="mt-3 text-sm text-muted">
              {stay.name} sleeps up to {stay.guests}.
            </p>
          </Popover>
        </div>
      </div>

      {problem && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-danger">{problem}</p>}

      <button type="button" onClick={reserve} className="mt-4 h-14 w-full rounded-full bg-coral text-base font-extrabold text-white transition-colors hover:bg-coral-hover">
        {q ? 'Reserve' : 'Select dates to book'}
      </button>

      {q ? (
        <>
          <p className="mt-2 text-center text-sm text-muted">{q.depositAllowed ? 'Next: your details, then pay a deposit or the full amount' : `Next: your details, then pay ${formatMoney(q.total)} securely by card`}</p>
          {freeUntil && (
            <p className="mt-4 flex items-start gap-2 rounded-lg bg-ok-tint px-3 py-2.5 text-sm text-ok">
              <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <b>Free cancellation</b> until {formatDate(freeUntil, 'medium')}
              </span>
            </p>
          )}
          <PriceBreakdown q={q} className="mt-5" />
          {q.depositAllowed && (
            <p className="mt-3 text-sm text-muted">
              Or pay a {Math.round(policyOf(stay).depositShare * 100)}% deposit of {formatMoney(q.deposit)} today and the rest later.
            </p>
          )}
        </>
      ) : (
        <ul className="mt-4 space-y-1.5 text-sm text-muted">
          <li>Minimum stay: {stay.pricing.minNights} nights</li>
          <li>Cleaning fee: {formatMoney(stay.pricing.cleaningFee)} per stay</li>
          <li>No booking fees</li>
        </ul>
      )}

      <p className="mt-5 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
        <ShieldCheck className="h-4 w-4 text-ok" /> Secure payment by Stripe · Instant confirmation by email
      </p>
    </div>
  )
}
