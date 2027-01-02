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
 * Check-in, check-out and guests in one bar with a navy button. On the home page (`hero`) it is a
 * frosted panel laid over the photo.
 * On phones the fields stack into a card with a full-width button.
 */
export function SearchBar({ initial, onSearch, size = 'compact' }: Props) {
  const router = useRouter()
  const [range, setRange] = useState<Range>({ checkIn: initial?.checkIn, checkOut: initial?.checkOut })
  const [guests, setGuests] = useState(initial?.guests ?? 2)
  const [open, setOpen] = useState<'checkIn' | 'checkOut' | 'guests' | null>(null)
  const datesRef = useRef<HTMLDivElement>(null)
  const guestsRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(null), [])

  const choosingDate = open === 'checkIn' || open === 'checkOut'
  // Check-out needs a check-in first
  const dateField = open === 'checkOut' && !range.checkIn ? 'checkIn' : open

  const submit = () => {
    setOpen(null)
    const q: SearchQuery = { checkIn: range.checkIn, checkOut: range.checkOut, guests }
    if (onSearch) onSearch(q)
    else router.push(`/stays${searchString(q)}`)
  }

  /** On the results page (`onSearch`) the list updates as soon as the dates change, with no need to press Find a stay */
  const changeRange = (r: Range) => {
    setRange(r)
    const changed = r.checkIn !== range.checkIn || r.checkOut !== range.checkOut
    if (onSearch && changed && r.checkIn && r.checkOut) onSearch({ checkIn: r.checkIn, checkOut: r.checkOut, guests })
  }
  /** A new check-in that the old check-out no longer suits goes straight on to picking the check-out */
  const picked = (field: 'checkIn' | 'checkOut', r: Range) => (field === 'checkIn' && !r.checkOut ? setOpen('checkOut') : close())
  /** Guests apply when the panel closes, so the list does not jump on every + and − */
  const closeGuests = () => {
    setOpen(null)
    if (onSearch && guests !== (initial?.guests ?? 2)) onSearch({ checkIn: range.checkIn, checkOut: range.checkOut, guests })
  }

  const hero = size === 'hero'
  // Home page: the whole field is clickable, but the highlight is a small pill around the label and date
  const segment = (on: boolean) =>
    hero
      ? 'group w-full rounded-full py-2 text-left'
      : `w-full rounded-full px-5 py-2.5 text-left transition-colors ${on ? 'bg-white shadow-[0_6px_20px_-6px_rgb(16_24_40/0.25)]' : 'hover:bg-cream'}`
  const inner = (on: boolean) =>
    hero ? `inline-block rounded-full px-9 py-2 transition-colors ${on ? 'bg-cream' : 'group-hover:bg-cream/70'}` : 'block'
  const label = hero ? 'block text-[0.68rem] font-semibold tracking-[0.2em] text-brass uppercase' : 'block text-xs font-bold text-ink'
  const value = (v?: string) => `block truncate ${hero ? 'mt-1 font-display text-lg' : 'text-[0.95rem]'} ${v ? `${hero ? '' : 'font-semibold '}text-ink` : 'text-muted'}`

  return (
    <div
      className={`flex flex-col gap-1 p-2 sm:flex-row sm:items-center sm:gap-0 ${
        hero
          ? 'rounded-[2rem] bg-white/95 shadow-[0_30px_80px_-30px_rgb(0_0_0/0.6)] backdrop-blur-xl sm:rounded-full'
          : 'rounded-3xl border border-line bg-white shadow-[0_8px_24px_-16px_rgb(16_24_40/0.3)] sm:rounded-full'
      } ${open ? 'sm:bg-cream' : ''}`}
    >
      <div ref={datesRef} className="relative flex flex-1 flex-col gap-1 sm:flex-row sm:gap-0">
        <button type="button" className={segment(dateField === 'checkIn')} onClick={() => setOpen(open === 'checkIn' ? null : 'checkIn')} aria-expanded={dateField === 'checkIn'}>
          <span className={inner(dateField === 'checkIn')}>
            <span className={label}>Check in</span>
            <span className={value(range.checkIn)}>{range.checkIn ? formatDate(range.checkIn, 'medium') : 'Add dates'}</span>
          </span>
        </button>
        <button type="button" className={segment(dateField === 'checkOut')} onClick={() => setOpen(open === 'checkOut' ? null : 'checkOut')} aria-expanded={dateField === 'checkOut'}>
          <span className={inner(dateField === 'checkOut')}>
            <span className={label}>Check out</span>
            <span className={value(range.checkOut)}>{range.checkOut ? formatDate(range.checkOut, 'medium') : 'Add dates'}</span>
          </span>
        </button>
        {/*
          Each field picks only its own date, one month at a time. On the home page the calendar
          opens above the bar, in the same place for both fields, so nothing needs scrolling.
        */}
        <Popover
          open={choosingDate}
          onClose={close}
          anchor={datesRef}
          title={dateField === 'checkOut' ? 'Check-out date' : 'Check-in date'}
          above={hero}
          className="w-[360px] max-w-[calc(100vw-2.5rem)]"
        >
          <DateRangeCalendar key={dateField ?? ''} value={range} onChange={changeRange} months={1} field={dateField === 'checkOut' ? 'checkOut' : 'checkIn'} onPicked={picked} onDone={close} />
        </Popover>
      </div>


      <div ref={guestsRef} className="relative sm:w-[30%]">
        <button type="button" className={segment(open === 'guests')} onClick={() => setOpen(open === 'guests' ? null : 'guests')} aria-expanded={open === 'guests'}>
          <span className={inner(open === 'guests')}>
            <span className={label}>Guests</span>
            <span className={value('x')}>
              {guests} {guests === 1 ? 'guest' : 'guests'}
            </span>
          </span>
        </button>
        <Popover open={open === 'guests'} onClose={closeGuests} anchor={guestsRef} title="Guests" align="right" above={hero} className="w-[340px]">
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
        className={`flex shrink-0 items-center justify-center gap-2 bg-coral text-white transition-colors hover:bg-coral-hover ${
          hero ? 'h-16 rounded-full px-9 text-sm font-semibold tracking-[0.16em] uppercase' : 'h-12 rounded-full px-7 font-bold'
        }`}
      >
        <Search className="h-5 w-5" strokeWidth={hero ? 2 : 2.5} />
        {hero ? 'Check availability' : 'Search'}
      </button>
    </div>
  )
}
