'use client'

import { useState, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { formatMoney, cleaningNote, fromPrice, quote, rangeProblem } from '../../lib/booking'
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
 * The two-column body of an apartment page. The calendar on the page and the booking box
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
  const book = () => router.push(`/book/${stay.slug}${searchString({ ...range, guests })}`)

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
      <div className="min-w-0">
        {children}

        <section id="availability" className="scroll-mt-32 border-t border-line py-10">
          <h2 className="text-2xl font-extrabold">Availability and prices</h2>
          <p className="mt-1 text-text">
            {q
              ? `${formatRange(range.checkIn!, range.checkOut!)} · ${q.nights} nights · ${formatMoney(q.total)} total`
              : `Select your check-in and check-out dates. Minimum stay ${stay.pricing.minNights} nights.`}
          </p>
          <div className="mt-6 rounded-2xl border border-line p-4 sm:p-6">
            <DateRangeCalendar stay={stay} value={range} onChange={changeRange} />
          </div>
          {q && (
            <button type="button" onClick={book} className="mt-4 h-12 rounded-full bg-coral px-6 font-extrabold text-white hover:bg-coral-hover">
              Reserve these dates · {formatMoney(q.total)}
            </button>
          )}
        </section>

        {after}
      </div>

      <aside id="book" className="hidden scroll-mt-32 lg:block">
        <div className="sticky top-[132px]">
          <BookingCard stay={stay} range={range} onRange={changeRange} guests={guests} onGuests={changeGuests} />
        </div>
      </aside>

      {/* Phones: the price and the next step are always in reach, as on Airbnb */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-line bg-white px-5 py-3 lg:hidden">
        <div className="text-sm">
          {q ? (
            <>
              <p className="font-extrabold text-ink">{formatMoney(q.total)} total</p>
              <p className="text-muted">{formatRange(range.checkIn!, range.checkOut!)}</p>
            </>
          ) : (
            <>
              <p className="font-extrabold text-ink">
                <span className="font-medium text-muted">from</span> {formatMoney(fromPrice(stay))} <span className="font-medium text-muted">/ night</span>
              </p>
              <p className="text-muted">{cleaningNote(stay) || 'Add dates for the total'}</p>
            </>
          )}
        </div>
        {q ? (
          <button type="button" onClick={book} className="h-12 rounded-full bg-coral px-6 font-extrabold text-white">
            Reserve
          </button>
        ) : (
          <a href="#availability" className="inline-flex h-12 items-center rounded-full bg-coral px-6 font-extrabold text-white">
            Check dates
          </a>
        )}
      </div>
    </div>
  )
}
