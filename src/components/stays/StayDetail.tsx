'use client'

import { useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { formatMoney, fromPrice, quote, rangeProblem } from '../../lib/booking'
import { formatRange } from '../../lib/dates'
import { searchString } from '../../lib/search'
import type { SearchQuery, Stay } from '../../types'
import { BookingCard } from '../booking/BookingCard'
import { DateRangeCalendar, type Range } from '../booking/DateRangeCalendar'

type Props = {
  stay: Stay
  initial: SearchQuery
  /** Server-rendered details shown above the calendar */
  children: ReactNode
  /** Server-rendered sections shown below it */
  after: ReactNode
}

/**
 * The two-column body of an apartment page. The calendar on the page and the booking card
 * share one set of dates, kept in the address so a refresh or shared link keeps them.
 */
export function StayDetail({ stay, initial, children, after }: Props) {
  const router = useRouter()
  const [range, setRange] = useState<Range>({ checkIn: initial.checkIn, checkOut: initial.checkOut })
  const [guests, setGuests] = useState(Math.min(initial.guests, stay.guests))

  const sync = (r: Range, g: number) => router.replace(`/stays/${stay.slug}${searchString({ ...r, guests: g })}`, { scroll: false })
  const changeRange = (r: Range) => {
    setRange(r)
    if ((r.checkIn && r.checkOut) || (!r.checkIn && !r.checkOut)) sync(r, guests)
  }
  const changeGuests = (g: number) => {
    setGuests(g)
    sync(range, g)
  }

  const ok = range.checkIn && range.checkOut && !rangeProblem(stay, range.checkIn, range.checkOut)
  const q = ok ? quote(stay, range.checkIn!, range.checkOut!) : null

  return (
    <div className="grid gap-14 lg:grid-cols-[1fr_400px] lg:gap-16">
      <div className="min-w-0">
        {children}

        <section id="availability" className="scroll-mt-28 border-t border-line py-12">
          <h2 className="font-display text-3xl text-ink sm:text-4xl">Availability</h2>
          <p className="mt-2 text-text">
            {q ? `${q.nights} nights · ${formatRange(range.checkIn!, range.checkOut!)}` : `Minimum stay ${stay.pricing.minNights} nights. Crossed-out dates are booked.`}
          </p>
          <div className="mt-8 rounded-[28px] border border-line bg-white p-5 sm:p-7">
            <DateRangeCalendar stay={stay} value={range} onChange={changeRange} />
          </div>
        </section>

        {after}
      </div>

      <aside id="book" className="scroll-mt-28">
        <div className="lg:sticky lg:top-[104px]">
          <BookingCard stay={stay} range={range} onRange={changeRange} guests={guests} onGuests={changeGuests} />
        </div>
      </aside>

      {/* Phones: price and a shortcut to the booking card, always in reach */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-cream/95 px-5 py-3 backdrop-blur-md lg:hidden">
        <p className="text-sm text-muted">
          {q ? (
            <>
              <span className="font-display text-xl text-ink">{formatMoney(q.total)}</span> · {q.nights} nights
            </>
          ) : (
            <>
              from <span className="font-display text-xl text-ink">{formatMoney(fromPrice(stay))}</span> / night
            </>
          )}
        </p>
        <a href={q ? '#book' : '#availability'} className="rounded-full bg-navy px-6 py-3 text-sm font-semibold text-cream">
          {q ? 'Reserve' : 'Check dates'}
        </a>
      </div>
    </div>
  )
}
