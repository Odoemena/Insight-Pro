'use client'

import { useCallback, useRef, useState } from 'react'
import { ShieldCheck, Star } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { formatMoney, fromPrice, quote, rangeProblem } from '../../lib/booking'
import { formatDate } from '../../lib/dates'
import { searchString } from '../../lib/search'
import type { Stay } from '../../types'
import { Button } from '../ui/Button'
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
  const [open, setOpen] = useState<'dates' | 'guests' | null>(null)
  const datesRef = useRef<HTMLDivElement>(null)
  const guestsRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(null), [])

  const { checkIn, checkOut } = range
  const problem = checkIn && checkOut ? rangeProblem(stay, checkIn, checkOut) : null
  const q = checkIn && checkOut && !problem ? quote(stay, checkIn, checkOut) : null

  const reserve = () => {
    if (!q) return setOpen('dates')
    router.push(`/book/${stay.slug}${searchString({ checkIn, checkOut, guests })}`)
  }

  const label = 'block text-[0.66rem] font-bold tracking-[0.18em] text-muted uppercase'
  const cell = 'w-full px-4 py-3 text-left transition-colors hover:bg-sand/60'

  return (
    <div className="rounded-[28px] border border-line bg-white p-6 shadow-[0_30px_60px_-40px_rgb(16_27_55/0.5)]">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-muted">
          {q ? (
            <>
              <span className="font-display text-3xl text-ink">{formatMoney(q.total)}</span> for {q.nights} nights
            </>
          ) : (
            <>
              from <span className="font-display text-3xl text-ink">{formatMoney(fromPrice(stay))}</span> / night
            </>
          )}
        </p>
        {stay.rating && (
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink">
            <Star className="h-4 w-4 fill-gold text-gold" /> {stay.rating.score.toFixed(2)}
          </span>
        )}
      </div>

      <div className="mt-5 overflow-visible rounded-2xl border border-line">
        <div ref={datesRef} className="relative grid grid-cols-2 border-b border-line">
          <button type="button" className={`${cell} rounded-tl-2xl border-r border-line`} onClick={() => setOpen(open === 'dates' ? null : 'dates')} aria-expanded={open === 'dates'}>
            <span className={label}>Check in</span>
            <span className={`text-[0.95rem] font-semibold ${checkIn ? 'text-ink' : 'text-muted'}`}>{checkIn ? formatDate(checkIn, 'medium') : 'Add date'}</span>
          </button>
          <button type="button" className={`${cell} rounded-tr-2xl`} onClick={() => setOpen(open === 'dates' ? null : 'dates')} aria-expanded={open === 'dates'}>
            <span className={label}>Check out</span>
            <span className={`text-[0.95rem] font-semibold ${checkOut ? 'text-ink' : 'text-muted'}`}>{checkOut ? formatDate(checkOut, 'medium') : 'Add date'}</span>
          </button>
          <Popover open={open === 'dates'} onClose={close} anchor={datesRef} title="Choose your dates" align="right" className="w-[660px] max-w-[calc(100vw-2.5rem)]">
            <DateRangeCalendar
              stay={stay}
              value={range}
              onChange={(r) => {
                onRange(r)
                if (r.checkIn && r.checkOut) setOpen(null)
              }}
            />
          </Popover>
        </div>
        <div ref={guestsRef} className="relative">
          <button type="button" className={`${cell} rounded-b-2xl`} onClick={() => setOpen(open === 'guests' ? null : 'guests')} aria-expanded={open === 'guests'}>
            <span className={label}>Guests</span>
            <span className="text-[0.95rem] font-semibold text-ink">
              {guests} {guests === 1 ? 'guest' : 'guests'}
            </span>
          </button>
          <Popover open={open === 'guests'} onClose={close} anchor={guestsRef} title="Who is coming?" align="right" className="w-[340px]">
            <GuestStepper value={guests} onChange={onGuests} max={stay.guests} />
            <p className="mt-4 text-sm text-muted">
              {stay.name} sleeps up to {stay.guests}.
            </p>
          </Popover>
        </div>
      </div>

      {problem && <p className="mt-3 text-sm text-danger">{problem}</p>}

      <Button onClick={reserve} size="lg" className="mt-5 w-full">
        {q ? 'Reserve' : 'Check availability'}
      </Button>

      {q ? (
        <>
          <p className="mt-3 text-center text-sm text-muted">You won’t be charged yet</p>
          <PriceBreakdown q={q} className="mt-5" />
        </>
      ) : (
        <p className="mt-4 text-center text-sm text-muted">
          Minimum stay {stay.pricing.minNights} nights · Cleaning fee {formatMoney(stay.pricing.cleaningFee)}
        </p>
      )}

      <p className="mt-6 flex items-center gap-3 rounded-2xl bg-paper px-4 py-3 text-sm text-text">
        <ShieldCheck className="h-5 w-5 shrink-0 text-gold-deep" />
        Book direct: no platform fees, and secure payment by Stripe.
      </p>
    </div>
  )
}
