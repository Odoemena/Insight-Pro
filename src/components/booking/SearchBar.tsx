'use client'

import { useCallback, useRef, useState } from 'react'
import { CalendarDays, Search, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { formatDate } from '../../lib/dates'
import { MAX_GUESTS, searchString } from '../../lib/search'
import type { SearchQuery } from '../../types'
import { DateRangeCalendar, type Range } from './DateRangeCalendar'
import { GuestStepper } from './GuestStepper'
import { Popover } from './Popover'

type Props = {
  initial?: SearchQuery
  /** Defaults to opening /stays with the search */
  onSearch?: (q: SearchQuery) => void
  /** `hero` is the large version on the home page */
  size?: 'hero' | 'compact'
}

/** Check-in, check-out and guests, styled as clear form fields, with one obvious button */
export function SearchBar({ initial, onSearch, size = 'compact' }: Props) {
  const router = useRouter()
  const [range, setRange] = useState<Range>({ checkIn: initial?.checkIn, checkOut: initial?.checkOut })
  const [guests, setGuests] = useState(initial?.guests ?? 2)
  const [open, setOpen] = useState<'dates' | 'guests' | null>(null)
  const datesRef = useRef<HTMLDivElement>(null)
  const guestsRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(null), [])

  const changeRange = (r: Range) => {
    setRange(r)
    // Both dates chosen: move straight on to guests
    if (r.checkIn && r.checkOut) setOpen('guests')
  }

  const submit = () => {
    setOpen(null)
    const q: SearchQuery = { checkIn: range.checkIn, checkOut: range.checkOut, guests }
    if (onSearch) onSearch(q)
    else router.push(`/stays${searchString(q)}`)
  }

  const hero = size === 'hero'
  const field = `flex w-full items-center gap-3 rounded-xl border bg-white px-4 text-left transition-colors ${hero ? 'h-16' : 'h-14'}`
  const fieldState = (on: boolean) => (on ? 'border-ink ring-1 ring-ink' : 'border-line-strong hover:border-ink')
  const label = 'block text-xs font-semibold text-muted'
  const value = (v?: string) => `block truncate font-bold ${v ? 'text-ink' : 'text-muted'}`

  return (
    <div className={`grid gap-2 rounded-2xl bg-white p-2 sm:grid-cols-[1fr_1fr_0.85fr_auto] ${hero ? 'shadow-[0_24px_60px_-24px_rgb(0_0_0/0.45)]' : 'border border-line'}`}>
      <div ref={datesRef} className="relative grid grid-cols-2 gap-2 sm:col-span-2">
        <button type="button" className={`${field} ${fieldState(open === 'dates' && !range.checkIn)}`} onClick={() => setOpen('dates')} aria-expanded={open === 'dates'}>
          <CalendarDays className="h-5 w-5 shrink-0 text-gold-deep" />
          <span className="min-w-0">
            <span className={label}>Check-in</span>
            <span className={value(range.checkIn)}>{range.checkIn ? formatDate(range.checkIn, 'medium') : 'Add date'}</span>
          </span>
        </button>
        <button
          type="button"
          className={`${field} ${fieldState(open === 'dates' && !!range.checkIn && !range.checkOut)}`}
          onClick={() => setOpen('dates')}
          aria-expanded={open === 'dates'}
        >
          <CalendarDays className="h-5 w-5 shrink-0 text-gold-deep" />
          <span className="min-w-0">
            <span className={label}>Check-out</span>
            <span className={value(range.checkOut)}>{range.checkOut ? formatDate(range.checkOut, 'medium') : 'Add date'}</span>
          </span>
        </button>
        <Popover open={open === 'dates'} onClose={close} anchor={datesRef} title="Select your dates" className="w-[600px] max-w-[calc(100vw-2.5rem)]">
          <DateRangeCalendar value={range} onChange={changeRange} onDone={() => setOpen(range.checkIn && range.checkOut ? 'guests' : null)} />
        </Popover>
      </div>

      <div ref={guestsRef} className="relative">
        <button type="button" className={`${field} ${fieldState(open === 'guests')}`} onClick={() => setOpen(open === 'guests' ? null : 'guests')} aria-expanded={open === 'guests'}>
          <Users className="h-5 w-5 shrink-0 text-gold-deep" />
          <span>
            <span className={label}>Guests</span>
            <span className={value('x')}>
              {guests} {guests === 1 ? 'guest' : 'guests'}
            </span>
          </span>
        </button>
        <Popover open={open === 'guests'} onClose={close} anchor={guestsRef} title="Guests" align="right" className="w-[340px]">
          <GuestStepper value={guests} onChange={setGuests} max={MAX_GUESTS} />
          <p className="mt-3 text-sm text-muted">Our apartments sleep up to {MAX_GUESTS}.</p>
          <button type="button" onClick={submit} className="mt-5 h-12 w-full rounded-xl bg-gold font-bold text-navy hover:bg-gold-hover">
            Check availability
          </button>
        </Popover>
      </div>

      <button
        type="button"
        onClick={submit}
        className={`flex items-center justify-center gap-2 rounded-xl bg-gold px-6 font-bold text-navy transition-colors hover:bg-gold-hover ${hero ? 'h-16 text-base' : 'h-14'}`}
      >
        <Search className="h-5 w-5" />
        Check availability
      </button>
    </div>
  )
}
