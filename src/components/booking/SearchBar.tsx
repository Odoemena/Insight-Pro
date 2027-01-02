'use client'

import { useCallback, useRef, useState } from 'react'
import { ArrowRight, CalendarDays, Users } from 'lucide-react'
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
  /** `hero` is the dark glass version on the home page's night hero */
  size?: 'hero' | 'compact'
}

/**
 * Check-in, check-out and guests with a Find a stay button. Each date field picks only its own
 * date, one month at a time. On the home page (`hero`) it is a dark glass bar and the calendar
 * opens above it; elsewhere it is white fields in a grey bar. On phones the fields stack.
 */
export function SearchBar({ initial, onSearch, size = 'compact' }: Props) {
  const router = useRouter()
  const [range, setRange] = useState<Range>({ checkIn: initial?.checkIn, checkOut: initial?.checkOut })
  const [guests, setGuests] = useState(initial?.guests ?? 2)
  const [open, setOpen] = useState<'checkIn' | 'checkOut' | 'guests' | null>(null)
  const datesRef = useRef<HTMLDivElement>(null)
  const guestsRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(null), [])
  // Check-out needs a check-in first
  const dateField = open === 'checkOut' && !range.checkIn ? 'checkIn' : open
  const choosingDate = dateField === 'checkIn' || dateField === 'checkOut'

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
  const segment = (on: boolean) =>
    hero
      ? `flex w-full items-center gap-3 rounded-full px-5 py-3 text-left transition-colors ${on ? 'bg-white/15' : 'hover:bg-white/[0.08]'}`
      : `flex w-full items-center gap-3 rounded-[20px] bg-white px-5 py-2.5 text-left ring-2 transition-colors ${on ? 'ring-ink' : 'ring-transparent hover:ring-line-strong'}`
  const icon = hero ? 'h-5 w-5 shrink-0 text-amber' : 'h-5 w-5 shrink-0'
  const label = hero ? 'tag block text-amber' : 'block text-xs font-medium text-muted'
  const value = (v?: string) =>
    hero
      ? `mt-0.5 block truncate text-[0.95rem] font-semibold ${v ? 'text-white' : 'text-white/55'}`
      : `block truncate text-[0.95rem] ${v ? 'font-semibold text-ink' : 'text-muted'}`

  return (
    <div
      className={`grid gap-2 p-2 sm:grid-cols-[1fr_1fr_0.8fr_auto] ${
        hero ? 'rounded-[32px] border border-white/15 bg-white/[0.07] sm:rounded-full md:backdrop-blur-2xl' : 'rounded-[28px] bg-surface'
      }`}
    >
      <div ref={datesRef} className="relative grid grid-cols-2 gap-2 sm:col-span-2">
        <button type="button" className={segment(dateField === 'checkIn')} onClick={() => setOpen(open === 'checkIn' ? null : 'checkIn')} aria-expanded={dateField === 'checkIn'}>
          <CalendarDays className={icon} />
          <span className="min-w-0">
            <span className={label}>Check-in</span>
            <span className={value(range.checkIn)}>{range.checkIn ? formatDate(range.checkIn, 'medium') : 'Add date'}</span>
          </span>
        </button>
        <button type="button" className={segment(dateField === 'checkOut')} onClick={() => setOpen(open === 'checkOut' ? null : 'checkOut')} aria-expanded={dateField === 'checkOut'}>
          <CalendarDays className={icon} />
          <span className="min-w-0">
            <span className={label}>Check-out</span>
            <span className={value(range.checkOut)}>{range.checkOut ? formatDate(range.checkOut, 'medium') : 'Add date'}</span>
          </span>
        </button>
        {/* One calendar, in the same place for both fields; above the bar on the home page so nothing needs scrolling */}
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

      <div ref={guestsRef} className="relative">
        <button type="button" className={segment(open === 'guests')} onClick={() => setOpen(open === 'guests' ? null : 'guests')} aria-expanded={open === 'guests'}>
          <Users className={icon} />
          <span>
            <span className={label}>Guests</span>
            <span className={value('x')}>
              {guests} {guests === 1 ? 'guest' : 'guests'}
            </span>
          </span>
        </button>
        <Popover open={open === 'guests'} onClose={closeGuests} anchor={guestsRef} title="Guests" align="right" above={hero} className="w-[340px]">
          <GuestStepper value={guests} onChange={setGuests} max={MAX_GUESTS} />
          <p className="mt-3 text-sm text-muted">Our apartments sleep up to {MAX_GUESTS}.</p>
          <button type="button" onClick={submit} className="mt-5 h-12 w-full rounded-full bg-ink font-bold text-white hover:bg-ink-soft">
            Find a stay
          </button>
        </Popover>
      </div>

      <button
        type="button"
        onClick={submit}
        className={`group flex shrink-0 items-center justify-center gap-2 px-8 font-bold transition-colors ${
          hero ? 'h-[60px] rounded-full bg-amber text-ink hover:bg-amber-hover' : 'h-14 rounded-[20px] bg-ink text-white hover:bg-ink-soft'
        }`}
      >
        Find a stay <ArrowRight className={`h-5 w-5 transition-transform group-hover:translate-x-1 ${hero ? '' : 'text-amber'}`} strokeWidth={2.5} />
      </button>
    </div>
  )
}
