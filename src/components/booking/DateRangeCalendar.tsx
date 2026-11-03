'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { isNightBooked, lastCheckOut } from '../../lib/booking'
import { daysBetween, formatDate, formatMonth, fromISO, toISO, today } from '../../lib/dates'
import type { ISODate, Stay } from '../../types'

export type Range = { checkIn?: ISODate; checkOut?: ISODate }

type Props = {
  value: Range
  onChange: (range: Range) => void
  /** With a stay, its booked nights and minimum stay are respected; without one any dates can be picked */
  stay?: Stay
  months?: 1 | 2
  className?: string
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

/** Days to show for a month, Monday first, with blanks before the 1st */
function monthGrid(year: number, month: number): (ISODate | null)[] {
  const first = new Date(year, month, 1)
  const blanks = (first.getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => toISO(new Date(year, month, i + 1)))]
}

export function DateRangeCalendar({ value, onChange, stay, months = 2, className = '' }: Props) {
  const now = today()
  const start = fromISO(value.checkIn ?? now)
  const [view, setView] = useState({ y: start.getFullYear(), m: start.getMonth() })
  const [hover, setHover] = useState<ISODate | null>(null)
  const { checkIn, checkOut } = value
  const choosingCheckOut = !!checkIn && !checkOut
  const minNights = stay?.pricing.minNights ?? 1

  // Once check-in is chosen, the stay can run until the next booked night
  const limit = useMemo(() => (stay && checkIn && !checkOut ? lastCheckOut(stay, checkIn) : null), [stay, checkIn, checkOut])

  const canCheckIn = (d: ISODate) => d >= now && !(stay && isNightBooked(stay, d))
  const canCheckOut = (d: ISODate) => !!checkIn && d > checkIn && daysBetween(checkIn, d) >= minNights && (!limit || d <= limit)

  function pick(d: ISODate) {
    if (choosingCheckOut && canCheckOut(d)) return onChange({ checkIn, checkOut: d })
    if (canCheckIn(d)) onChange({ checkIn: d, checkOut: undefined })
  }

  const isBeforeView = view.y < new Date().getFullYear() || (view.y === new Date().getFullYear() && view.m <= new Date().getMonth())
  const shift = (n: number) => setView(({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 }))

  const rangeEnd = checkOut ?? (choosingCheckOut && hover && canCheckOut(hover) ? hover : null)

  return (
    <div className={className}>
      <div className="relative">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={isBeforeView}
          aria-label="Previous month"
          className="absolute top-0 left-0 flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-sand disabled:opacity-25"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Next month"
          className="absolute top-0 right-0 flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-sand"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className={`grid gap-8 ${months === 2 ? 'sm:grid-cols-2' : ''}`}>
          {Array.from({ length: months }, (_, i) => {
            const d = new Date(view.y, view.m + i, 1)
            return (
              <div key={i} className={i > 0 ? 'hidden sm:block' : ''}>
                <p className="flex h-9 items-center justify-center font-display text-xl text-ink">{formatMonth(d)}</p>
                <div className="mt-3 grid grid-cols-7 text-center text-[0.7rem] font-bold tracking-wider text-muted uppercase">
                  {WEEKDAYS.map((w) => (
                    <span key={w} className="py-1">
                      {w}
                    </span>
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-7" onMouseLeave={() => setHover(null)}>
                  {monthGrid(d.getFullYear(), d.getMonth()).map((iso, k) => {
                    if (!iso) return <span key={`b${k}`} />
                    const past = iso < now
                    const booked = !!stay && isNightBooked(stay, iso)
                    const selectable = choosingCheckOut ? canCheckOut(iso) || canCheckIn(iso) : canCheckIn(iso)
                    const isStart = iso === checkIn
                    const isEnd = iso === rangeEnd
                    const inRange = !!checkIn && !!rangeEnd && iso > checkIn && iso < rangeEnd
                    // A check-out on the morning the next guest arrives is fine, even though that night is booked
                    const checkoutOnly = choosingCheckOut && booked && canCheckOut(iso)
                    const status = past ? 'unavailable' : booked && !checkoutOnly ? 'booked' : checkoutOnly ? 'check-out only' : 'available'
                    return (
                      <div
                        key={iso}
                        className={`relative flex h-11 items-center justify-center ${inRange ? 'bg-gold-soft/45' : ''} ${
                          isStart && rangeEnd ? 'bg-gradient-to-r from-transparent from-50% to-gold-soft/45 to-50%' : ''
                        } ${isEnd && checkIn ? 'bg-gradient-to-l from-transparent from-50% to-gold-soft/45 to-50%' : ''}`}
                      >
                        <button
                          type="button"
                          disabled={!selectable}
                          onClick={() => pick(iso)}
                          onMouseEnter={() => setHover(iso)}
                          aria-pressed={isStart || isEnd}
                          aria-label={`${formatDate(iso, 'long')}, ${status}${isStart ? ', check-in' : ''}${isEnd && checkOut ? ', check-out' : ''}`}
                          className={`relative flex h-10 w-10 items-center justify-center rounded-full text-sm tabular-nums transition-colors ${
                            isStart || isEnd
                              ? 'bg-navy font-bold text-cream'
                              : selectable
                                ? 'font-semibold text-ink hover:ring-2 hover:ring-navy'
                                : booked && !past
                                  ? 'text-muted/60 line-through decoration-muted/50'
                                  : 'text-muted/40'
                          }`}
                        >
                          {fromISO(iso).getDate()}
                        </button>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm">
        <p className="text-muted">
          {choosingCheckOut
            ? minNights > 1
              ? `Now choose check-out (minimum ${minNights} nights)`
              : 'Now choose check-out'
            : checkIn && checkOut
              ? `${daysBetween(checkIn, checkOut)} nights`
              : 'Choose your check-in date'}
        </p>
        <div className="flex items-center gap-4">
          {stay && (
            <span className="inline-flex items-center gap-2 text-muted">
              <span className="text-xs line-through">14</span> Booked
            </span>
          )}
          {(checkIn || checkOut) && (
            <button type="button" onClick={() => onChange({})} className="font-semibold text-ink underline underline-offset-4 hover:text-gold-deep">
              Clear dates
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
