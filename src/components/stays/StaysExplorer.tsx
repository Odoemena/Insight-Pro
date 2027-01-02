'use client'

import { useMemo, useState } from 'react'
import { List, Map as MapIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { fromPrice, quote, rangeProblem, stayIssue } from '../../lib/booking'
import { addDays, formatDate, formatRange } from '../../lib/dates'
import { searchString } from '../../lib/search'
import type { SearchQuery, Stay } from '../../types'
import { SearchBar } from '../booking/SearchBar'
import { Select } from '../ui/Select'
import { LazyStayMap } from './LazyStayMap'
import { StayCard } from './StayCard'

type Props = { stays: Stay[]; initial: SearchQuery }

const CHIPS: { key: string; label: string; test: (s: Stay) => boolean }[] = [
  { key: 'b1', label: '1 bedroom', test: (s) => s.bedrooms === 1 },
  { key: 'b2', label: '2+ bedrooms', test: (s) => s.bedrooms >= 2 },
  { key: 'b3', label: '3 bedrooms', test: (s) => s.bedrooms >= 3 },
  { key: 'pets', label: 'Pet friendly', test: (s) => s.amenities.includes('pets') },
  { key: 'work', label: 'Workspace', test: (s) => s.amenities.includes('workspace') },
  { key: 'dryer', label: 'Tumble dryer', test: (s) => s.amenities.includes('dryer') },
]

type Sort = 'recommended' | 'price' | 'rating'

export function StaysExplorer({ stays, initial }: Props) {
  const router = useRouter()
  const [query, setQuery] = useState(initial)
  const [chips, setChips] = useState<string[]>([])
  const [sort, setSort] = useState<Sort>('recommended')
  const [hovered, setHovered] = useState<string | null>(null)
  const [showMap, setShowMap] = useState(false)

  const search = (q: SearchQuery) => {
    setQuery(q)
    // Keep the search in the address so it survives a refresh and can be shared
    router.replace(`/stays${searchString(q)}`, { scroll: false })
  }

  const dated = !!(query.checkIn && query.checkOut)
  const free = (s: Stay) => !dated || !rangeProblem(s, query.checkIn!, query.checkOut!)
  const price = (s: Stay) => (dated && free(s) ? quote(s, query.checkIn!, query.checkOut!).total : fromPrice(s))

  const results = useMemo(() => {
    const list = stays.filter((s) => s.guests >= query.guests && chips.every((k) => CHIPS.find((c) => c.key === k)!.test(s)))
    const order = (a: Stay, b: Stay) =>
      sort === 'price' ? price(a) - price(b) : sort === 'rating' ? (b.rating?.score ?? 0) - (a.rating?.score ?? 0) : 0
    // Free for the dates first, then those free for a slightly longer stay, then booked ones
    const rank = (s: Stay) => {
      if (free(s)) return 0
      const issue = stayIssue(s, query.checkIn!, query.checkOut!)
      return issue?.kind === 'min-nights' && issue.extendTo ? 1 : 2
    }
    return list.sort((a, b) => rank(a) - rank(b) || order(a, b))
  }, [stays, query, chips, sort])

  const available = results.filter(free).length
  /** Free for the dates, but the stay is shorter than their minimum: a longer search would show them */
  const tooShort = dated
    ? results.flatMap((s) => {
        const issue = stayIssue(s, query.checkIn!, query.checkOut!)
        return issue?.kind === 'min-nights' && issue.extendTo ? [issue.minNights] : []
      })
    : []
  const longerNights = tooShort.length ? Math.min(...tooShort) : 0
  const toggle = (k: string) => setChips((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]))

  return (
    <>
      <div className="border-b border-line bg-surface">
        <div className="mx-auto w-full max-w-[1400px] px-5 py-4 sm:px-8">
          {/* Keyed by the search, so it shows new dates set from elsewhere (e.g. “Search 2 nights”) */}
          <SearchBar key={`${query.checkIn}|${query.checkOut}|${query.guests}`} initial={query} onSearch={search} />
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-[minmax(0,1fr)] gap-8 px-5 pt-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_440px] xl:grid-cols-[minmax(0,1fr)_520px]">
        <div className={`min-w-0 ${showMap ? 'hidden lg:block' : ''}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-extrabold sm:text-2xl" aria-live="polite">
              {dated ? (available === 0 ? 'No apartments available' : `${available} ${available === 1 ? 'apartment' : 'apartments'} available`) : 'Our apartments'}
              <span className="block text-sm font-medium text-muted sm:inline sm:pl-2">
                {dated ? `${formatRange(query.checkIn!, query.checkOut!)} · ${query.guests} guests` : `Jewellery Quarter, Birmingham · ${query.guests} guests`}
              </span>
            </h1>
            <div className="flex items-center gap-2 text-sm text-muted">
              <span aria-hidden="true">Sort by</span>
              <Select
                size="sm"
                ariaLabel="Sort by"
                value={sort}
                onChange={(v) => setSort(v as Sort)}
                className="w-52"
                options={[
                  { value: 'recommended', label: 'Recommended' },
                  { value: 'price', label: 'Price (lowest first)' },
                  { value: 'rating', label: 'Guest rating' },
                ]}
              />
            </div>
          </div>

          <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filters">
            {CHIPS.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => toggle(c.key)}
                aria-pressed={chips.includes(c.key)}
                className={`h-9 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors ${
                  chips.includes(c.key) ? 'border-ink bg-ink text-white' : 'border-line-strong text-ink hover:border-ink'
                }`}
              >
                {c.label}
              </button>
            ))}
            {chips.length > 0 && (
              <button type="button" onClick={() => setChips([])} className="h-9 shrink-0 px-2 text-sm font-bold text-ink underline underline-offset-4">
                Clear filters
              </button>
            )}
          </div>

          {!dated && (
            <p className="mt-5 rounded-full bg-coral-tint px-4 py-3 text-sm font-semibold text-ink">
              Add your dates above to see which apartments are free and the total price for your stay.
            </p>
          )}

          {longerNights > 0 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-coral-tint px-4 py-3 text-sm font-semibold text-ink">
              <p>
                {tooShort.length === 1 ? '1 apartment is' : `${tooShort.length} apartments are`} free from {formatDate(query.checkIn!)}, but{' '}
                {tooShort.length === 1 ? 'needs' : 'need'} a stay of at least {longerNights} nights.
              </p>
              <button
                type="button"
                onClick={() => search({ ...query, checkOut: addDays(query.checkIn!, longerNights) })}
                className="h-9 shrink-0 rounded-full bg-ink px-4 font-bold text-white"
              >
                Search {longerNights} nights
              </button>
            </div>
          )}

          <div className="mt-5 space-y-4">
            {results.length ? (
              results.map((s, i) => <StayCard key={s.slug} stay={s} query={query} layout="row" active={hovered === s.slug} onHover={setHovered} eager={i < 2} />)
            ) : (
              <div className="rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
                <p className="text-xl font-bold">No apartments match</p>
                <p className="mt-2 text-text">Try fewer guests or remove a filter.</p>
                <button type="button" onClick={() => setChips([])} className="mt-5 font-bold text-ink underline underline-offset-4">
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={`${showMap ? '' : 'hidden'} lg:block`}>
          <div className="sticky top-[84px] h-[calc(100vh-170px)] overflow-hidden rounded-2xl border border-line lg:h-[calc(100vh-100px)]">
            <LazyStayMap stays={results} activeSlug={hovered} search={searchString(query)} />
          </div>
        </div>
      </div>

      {/* Phones: switch between the list and the map */}
      <button
        type="button"
        onClick={() => setShowMap((v) => !v)}
        className="fixed bottom-5 left-1/2 z-40 inline-flex h-12 -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 font-bold text-white shadow-xl lg:hidden"
      >
        {showMap ? <List className="h-5 w-5" /> : <MapIcon className="h-5 w-5" />} {showMap ? 'Show list' : 'Show map'}
      </button>
    </>
  )
}
