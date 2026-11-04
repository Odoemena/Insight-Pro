'use client'

import { useCallback, useRef, useState } from 'react'
import { Search } from 'lucide-react'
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
  /** `hero` is the larger, floating version on the home page */
  size?: 'hero' | 'compact'
}

/**
 * Check-in, check-out and guests in one pill, as on Airbnb, with a coral Search button.
 * On phones the fields stack into a card with a full-width button.
 */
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
  const segment = (on: boolean) =>
    `w-full rounded-2xl px-5 text-left transition-colors sm:rounded-full ${hero ? 'py-3.5' : 'py-2.5'} ${
      on ? 'bg-white shadow-[0_6px_20px_-6px_rgb(0_0_0/0.25)]' : 'hover:bg-cream'
    }`
  const label = 'block text-xs font-bold text-ink'
  const value = (v?: string) => `block truncate text-[0.95rem] ${v ? 'font-semibold text-ink' : 'text-muted'}`

  return (
    <div
      className={`flex flex-col gap-1 rounded-3xl bg-white p-2 sm:flex-row sm:items-center sm:gap-0 sm:rounded-full ${
        hero ? 'shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)]' : 'border border-line shadow-[0_8px_24px_-16px_rgb(0_0_0/0.3)]'
      } ${open ? 'sm:bg-cream' : ''}`}
    >
      <div ref={datesRef} className="relative flex flex-1 flex-col gap-1 sm:flex-row sm:gap-0">
        <button type="button" className={segment(open === 'dates' && !range.checkIn)} onClick={() => setOpen('dates')} aria-expanded={open === 'dates'}>
          <span className={label}>Check in</span>
          <span className={value(range.checkIn)}>{range.checkIn ? formatDate(range.checkIn, 'medium') : 'Add dates'}</span>
        </button>
        <span className="hidden h-8 w-px shrink-0 self-center bg-line-strong sm:block" aria-hidden="true" />
        <button type="button" className={segment(open === 'dates' && !!range.checkIn && !range.checkOut)} onClick={() => setOpen('dates')} aria-expanded={open === 'dates'}>
          <span className={label}>Check out</span>
          <span className={value(range.checkOut)}>{range.checkOut ? formatDate(range.checkOut, 'medium') : 'Add dates'}</span>
        </button>
        <Popover open={open === 'dates'} onClose={close} anchor={datesRef} title="Select your dates" className="w-[600px] max-w-[calc(100vw-2.5rem)]">
          <DateRangeCalendar value={range} onChange={changeRange} onDone={() => setOpen(range.checkIn && range.checkOut ? 'guests' : null)} />
        </Popover>
      </div>

      <span className="hidden h-8 w-px shrink-0 bg-line-strong sm:block" aria-hidden="true" />

      <div ref={guestsRef} className="relative sm:w-[30%]">
        <button type="button" className={segment(open === 'guests')} onClick={() => setOpen(open === 'guests' ? null : 'guests')} aria-expanded={open === 'guests'}>
          <span className={label}>Guests</span>
          <span className={value('x')}>
            {guests} {guests === 1 ? 'guest' : 'guests'}
          </span>
        </button>
        <Popover open={open === 'guests'} onClose={close} anchor={guestsRef} title="Guests" align="right" className="w-[340px]">
          <GuestStepper value={guests} onChange={setGuests} max={MAX_GUESTS} />
          <p className="mt-3 text-sm text-muted">Our apartments sleep up to {MAX_GUESTS}.</p>
          <button type="button" onClick={submit} className="mt-5 h-12 w-full rounded-full bg-coral font-bold text-white hover:bg-coral-hover">
            Search
          </button>
        </Popover>
      </div>

      <button
        type="button"
        onClick={submit}
        className={`flex shrink-0 items-center justify-center gap-2 rounded-full bg-coral px-7 font-bold text-white shadow-[0_10px_28px_-8px_#ff5a3c] transition-colors hover:bg-coral-hover ${
          hero ? 'h-14 text-base' : 'h-12'
        }`}
      >
        <Search className="h-5 w-5" strokeWidth={2.5} />
        Search
      </button>
    </div>
  )
}
