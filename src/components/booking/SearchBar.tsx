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
  /** `hero` floats over the photo; `bar` sits on the page */
  variant?: 'hero' | 'bar'
}

export function SearchBar({ initial, onSearch, variant = 'bar' }: Props) {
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

  const hero = variant === 'hero'
  const segment = `group flex w-full items-center gap-3 rounded-full px-5 text-left transition-colors hover:bg-sand/70 ${hero ? 'py-3.5' : 'py-2.5'}`
  const label = 'block text-[0.68rem] font-bold tracking-[0.18em] text-muted uppercase'
  const valueText = (v?: string) => `block truncate text-[0.95rem] font-semibold ${v ? 'text-ink' : 'text-muted/80'}`

  return (
    <div
      className={`relative flex flex-col gap-1 rounded-[28px] border border-line bg-cream p-2 sm:flex-row sm:items-center sm:rounded-full ${
        hero ? 'shadow-[0_30px_70px_-30px_rgb(10_18_40/0.75)]' : 'shadow-[0_14px_40px_-28px_rgb(16_27_55/0.5)]'
      }`}
    >
      <div ref={datesRef} className="relative flex flex-1 flex-col sm:flex-row">
        <button type="button" className={`${segment} ${open === 'dates' ? 'bg-sand/70' : ''}`} onClick={() => setOpen(open === 'dates' ? null : 'dates')} aria-expanded={open === 'dates'}>
          <CalendarDays className="h-5 w-5 shrink-0 text-gold-deep" />
          <span className="min-w-0">
            <span className={label}>Check in</span>
            <span className={valueText(range.checkIn)}>{range.checkIn ? formatDate(range.checkIn, 'medium') : 'Add date'}</span>
          </span>
        </button>
        <span className="mx-1 hidden w-px self-stretch bg-line sm:block" aria-hidden="true" />
        <button type="button" className={`${segment} ${open === 'dates' ? 'bg-sand/70' : ''}`} onClick={() => setOpen(open === 'dates' ? null : 'dates')} aria-expanded={open === 'dates'}>
          <CalendarDays className="h-5 w-5 shrink-0 text-gold-deep sm:hidden" />
          <span className="min-w-0">
            <span className={label}>Check out</span>
            <span className={valueText(range.checkOut)}>{range.checkOut ? formatDate(range.checkOut, 'medium') : 'Add date'}</span>
          </span>
        </button>
        <Popover open={open === 'dates'} onClose={close} anchor={datesRef} title="When are you staying?" className="w-[680px] max-w-[calc(100vw-2.5rem)]">
          <DateRangeCalendar value={range} onChange={changeRange} />
        </Popover>
      </div>

      <span className="mx-1 hidden w-px self-stretch bg-line sm:block" aria-hidden="true" />

      <div ref={guestsRef} className="relative sm:w-[30%]">
        <button type="button" className={`${segment} ${open === 'guests' ? 'bg-sand/70' : ''}`} onClick={() => setOpen(open === 'guests' ? null : 'guests')} aria-expanded={open === 'guests'}>
          <Users className="h-5 w-5 shrink-0 text-gold-deep" />
          <span>
            <span className={label}>Guests</span>
            <span className={valueText('x')}>
              {guests} {guests === 1 ? 'guest' : 'guests'}
            </span>
          </span>
        </button>
        <Popover open={open === 'guests'} onClose={close} anchor={guestsRef} title="Who is coming?" align="right" className="w-[340px]">
          <GuestStepper value={guests} onChange={setGuests} max={MAX_GUESTS} />
          <p className="mt-4 text-sm text-muted">Our apartments sleep up to {MAX_GUESTS}.</p>
        </Popover>
      </div>

      <button
        type="button"
        onClick={submit}
        className={`flex shrink-0 items-center justify-center gap-2 rounded-full bg-navy font-semibold text-cream transition-all duration-300 hover:-translate-y-0.5 hover:bg-navy-soft ${
          hero ? 'h-14 px-7' : 'h-12 px-6'
        }`}
      >
        <Search className="h-5 w-5" />
        <span>Search</span>
      </button>
    </div>
  )
}
