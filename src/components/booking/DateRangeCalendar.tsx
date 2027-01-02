'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { isNightBooked, lastCheckOut, nightlyRate } from '../../lib/booking'
import { daysBetween, formatDate, formatMonth, formatRange, fromISO, toISO, today } from '../../lib/dates'
import type { ISODate, Stay } from '../../types'

export type Range = { checkIn?: ISODate; checkOut?: ISODate }

type Props = {
  value: Range
  onChange: (range: Range) => void
  /** With a stay, its booked nights, minimum stay and nightly prices are shown */
  stay?: Stay
  months?: 1 | 2
  /** Shows a Done button that closes the picker */
  onDone?: () => void
  /**
   * Which date a tap fills. Set by the separate Check-in and Check-out fields, so each one only
   * ever changes its own date. Without it, the first tap is check-in and the second check-out.
   */
  field?: 'checkIn' | 'checkOut'
  /** Called after a date is picked in `field` mode, with the date that was filled */
  onPicked?: (field: 'checkIn' | 'checkOut', range: Range) => void
  className?: string
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** Days to show for a month, Monday first, with blanks before the 1st */
function monthGrid(year: number, month: number): (ISODate | null)[] {
  const first = new Date(year, month, 1)
  const blanks = (first.getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => toISO(new Date(year, month, i + 1)))]
}

export function DateRangeCalendar({ value, onChange, stay, months = 2, onDone, field, onPicked, className = '' }: Props) {
  const now = today()
  const start = fromISO(value.checkIn ?? now)
  const [view, setView] = useState({ y: start.getFullYear(), m: start.getMonth() })
  const [hover, setHover] = useState<ISODate | null>(null)
  const { checkIn, checkOut } = value
  // Check-out can only be chosen once there is a check-in
  const mode = field === 'checkOut' && !checkIn ? 'checkIn' : field
  const choosingCheckOut = mode ? mode === 'checkOut' : !!checkIn && !checkOut
  const minNights = stay?.pricing.minNights ?? 1

  // Once check-in is chosen, the stay can run until the next booked night
  const limit = useMemo(() => (stay && checkIn && choosingCheckOut ? lastCheckOut(stay, checkIn) : null), [stay, checkIn, choosingCheckOut])

  const canCheckIn = (d: ISODate) => d >= now && !(stay && isNightBooked(stay, d))
  const canCheckOut = (d: ISODate) => !!checkIn && d > checkIn && daysBetween(checkIn, d) >= minNights && (!limit || d <= limit)

  /** Would the current check-out still work with this check-in? */
  const keepsCheckOut = (d: ISODate) =>
    !!checkOut && checkOut > d && daysBetween(d, checkOut) >= minNights && (!stay || lastCheckOut(stay, d) >= checkOut)

  function pick(d: ISODate) {
    if (mode === 'checkOut') {
      if (!canCheckOut(d)) return
      const next = { checkIn, checkOut: d }
      onChange(next)
      return onPicked?.('checkOut', next)
    }
    if (mode === 'checkIn') {
      if (!canCheckIn(d)) return
      const next = { checkIn: d, checkOut: keepsCheckOut(d) ? checkOut : undefined }
      onChange(next)
      return onPicked?.('checkIn', next)
    }
    if (choosingCheckOut && canCheckOut(d)) return onChange({ checkIn, checkOut: d })
    // Dates already chosen (often carried over from the search): a tap adjusts them, it does not start over
    if (checkIn && checkOut) {
      if (d === checkIn || d === checkOut) return
      const fitsAsCheckOut = d > checkIn && daysBetween(checkIn, d) >= minNights && (!stay || lastCheckOut(stay, checkIn) >= d)
      if (fitsAsCheckOut) return onChange({ checkIn, checkOut: d })
      if (d < checkIn && canCheckIn(d)) return onChange({ checkIn: d, checkOut: keepsCheckOut(d) ? checkOut : undefined })
    }
    if (canCheckIn(d)) onChange({ checkIn: d, checkOut: undefined })
  }

  const thisMonth = new Date()
  const atStart = view.y === thisMonth.getFullYear() && view.m <= thisMonth.getMonth()
  const shift = (n: number) => setView(({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 }))
  const rangeEnd = choosingCheckOut && hover && canCheckOut(hover) ? hover : (checkOut ?? null)

  const prompt = mode
    ? mode === 'checkIn'
      ? 'Select your check-in date'
      : `Select your check-out date${minNights > 1 ? ` (minimum ${minNights} nights)` : ''}`
    : choosingCheckOut
    ? `Now select your check-out date${minNights > 1 ? ` (minimum ${minNights} nights)` : ''}`
    : checkIn && checkOut
      ? `${daysBetween(checkIn, checkOut)} nights · ${formatRange(checkIn, checkOut)}`
      : 'Select your check-in date'

  return (
    <div className={className}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="text-sm font-bold text-ink" aria-live="polite">
          {prompt}
        </p>
        {!mode && (checkIn || checkOut) && (
          <button type="button" onClick={() => onChange({})} className="shrink-0 text-sm font-semibold text-ink underline underline-offset-4 hover:text-muted">
            Clear dates
          </button>
        )}
      </div>
      <div className="relative">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={atStart}
          aria-label="Previous month"
          className="absolute top-0 left-0 flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink hover:border-ink disabled:opacity-30 disabled:hover:border-line"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Next month"
          className="absolute top-0 right-0 flex h-8 w-8 items-center justify-center rounded-lg border border-line text-ink hover:border-ink"
        >
          <ChevronRight className="h-4 w-4" />
        </button>

        <div className={`grid gap-6 ${months === 2 ? 'md:grid-cols-2' : ''}`}>
          {Array.from({ length: months }, (_, i) => {
            const d = new Date(view.y, view.m + i, 1)
            return (
              <div key={i} className={i > 0 ? 'hidden md:block' : ''}>
                <p className="flex h-8 items-center justify-center text-sm font-bold text-ink">{formatMonth(d)}</p>
                <div className="mt-2 grid grid-cols-7 text-center text-[0.7rem] font-semibold text-muted">
                  {WEEKDAYS.map((w) => (
                    <span key={w} className="py-1">
                      {w}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-y-0.5" onMouseLeave={() => setHover(null)}>
                  {monthGrid(d.getFullYear(), d.getMonth()).map((iso, k) => {
                    if (!iso) return <span key={`b${k}`} />
                    const past = iso < now
                    const booked = !!stay && isNightBooked(stay, iso)
                    const selectable = mode === 'checkOut' ? canCheckOut(iso) : choosingCheckOut && !mode ? canCheckOut(iso) || canCheckIn(iso) : canCheckIn(iso)
                    const isStart = iso === checkIn
                    const isEnd = iso === rangeEnd
                    const inRange = !!checkIn && !!rangeEnd && iso > checkIn && iso < rangeEnd
                    // Checking out on the morning the next guest arrives is fine, even though that night is booked
                    const checkoutOnly = choosingCheckOut && booked && canCheckOut(iso)
                    const status = past ? 'unavailable' : booked && !checkoutOnly ? 'booked' : checkoutOnly ? 'check-out only' : 'available'
                    const price = stay && !past && !booked ? nightlyRate(stay, iso) : null
                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={!selectable}
                        onClick={() => pick(iso)}
                        onMouseEnter={() => setHover(iso)}
                        aria-pressed={isStart || isEnd}
                        aria-label={`${formatDate(iso, 'long')}, ${status}${price ? `, £${price} a night` : ''}${isStart ? ', check-in' : ''}${isEnd && checkOut ? ', check-out' : ''}`}
                        className={`flex flex-col items-center justify-center rounded-lg tabular-nums transition-colors ${stay ? 'h-10' : 'h-9'} ${
                          isStart || isEnd
                            ? 'bg-ink text-white'
                            : inRange
                              ? 'bg-coral-tint text-ink'
                              : selectable
                                ? 'text-ink hover:bg-surface hover:ring-1 hover:ring-ink'
                                : booked && !past
                                  ? 'bg-[repeating-linear-gradient(135deg,transparent_0_5px,#ececE6_5px_6px)] text-muted/70 line-through'
                                  : 'text-muted/40'
                        }`}
                      >
                        <span className="text-[0.8rem] leading-tight font-semibold">{fromISO(iso).getDate()}</span>
                        {price !== null && (selectable || inRange || isStart) && (
                          <span className={`text-[0.58rem] leading-none ${isStart || isEnd ? 'text-white/80' : 'text-muted'}`}>£{price}</span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-xs">
        <div className="flex items-center gap-4 text-muted">
          {stay && (
            <>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded bg-[repeating-linear-gradient(135deg,transparent_0_3px,#cfcfc6_3px_4px)] ring-1 ring-line" /> Booked
              </span>
              <span>Prices per night</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange({})}
            disabled={!checkIn}
            className="h-9 rounded-lg px-2 text-sm font-bold text-ink underline underline-offset-4 disabled:no-underline disabled:opacity-40"
          >
            Clear dates
          </button>
          {onDone && (
            <button type="button" onClick={onDone} className="h-9 rounded-lg bg-ink px-4 text-sm font-bold text-white hover:bg-ink-soft">
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
