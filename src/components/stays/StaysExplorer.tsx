'use client'

import { useMemo, useState } from 'react'
import { Map as MapIcon, List } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { formatMoney, fromPrice, rangeProblem } from '../../lib/booking'
import { formatRange } from '../../lib/dates'
import { searchString } from '../../lib/search'
import type { SearchQuery, Stay } from '../../types'
import { SearchBar } from '../booking/SearchBar'
import { LazyStayMap } from './LazyStayMap'
import { StayCard } from './StayCard'

type Props = { stays: Stay[]; initial: SearchQuery }

const BEDROOMS = [
  { label: 'Any', min: 0 },
  { label: '1+', min: 1 },
  { label: '2+', min: 2 },
  { label: '3+', min: 3 },
]

export function StaysExplorer({ stays, initial }: Props) {
  const router = useRouter()
  const [query, setQuery] = useState(initial)
  const [minBeds, setMinBeds] = useState(0)
  const maxPrice = Math.max(...stays.map(fromPrice))
  const [priceCap, setPriceCap] = useState(maxPrice)
  const [hovered, setHovered] = useState<string | null>(null)
  const [showMap, setShowMap] = useState(false)

  const search = (q: SearchQuery) => {
    setQuery(q)
    // Keep the search in the address so it survives a refresh and can be shared
    router.replace(`/stays${searchString(q)}`, { scroll: false })
  }

  const dated = query.checkIn && query.checkOut
  const results = useMemo(
    () =>
      stays
        .filter((s) => s.guests >= query.guests && s.bedrooms >= minBeds && fromPrice(s) <= priceCap)
        // Apartments free for the dates come first
        .sort((a, b) => Number(!!dated && !!rangeProblem(a, query.checkIn!, query.checkOut!)) - Number(!!dated && !!rangeProblem(b, query.checkIn!, query.checkOut!))),
    [stays, query, minBeds, priceCap, dated],
  )
  const available = dated ? results.filter((s) => !rangeProblem(s, query.checkIn!, query.checkOut!)).length : results.length
  const qs = searchString(query)

  return (
    <>
      <div className="mx-auto max-w-4xl">
        <SearchBar initial={query} onSearch={search} />
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-b border-line pb-6">
        <p className="text-text" aria-live="polite">
          <span className="font-display text-2xl text-ink">
            {available} {available === 1 ? 'apartment' : 'apartments'}
          </span>{' '}
          {dated ? `free for ${formatRange(query.checkIn!, query.checkOut!)}` : 'in the Jewellery Quarter'}
          {query.guests > 1 && ` · ${query.guests} guests`}
        </p>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div className="flex items-center gap-2" role="group" aria-label="Bedrooms">
            <span className="text-sm font-semibold text-muted">Bedrooms</span>
            <div className="flex rounded-full border border-line bg-white p-1">
              {BEDROOMS.map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => setMinBeds(b.min)}
                  aria-pressed={minBeds === b.min}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors ${minBeds === b.min ? 'bg-navy text-cream' : 'text-ink hover:bg-sand'}`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <label className="flex items-center gap-3 text-sm font-semibold text-muted">
            Up to <span className="w-12 text-ink tabular-nums">{formatMoney(priceCap)}</span>
            <input
              type="range"
              min={Math.min(...stays.map(fromPrice))}
              max={maxPrice}
              step={5}
              value={priceCap}
              onChange={(e) => setPriceCap(Number(e.target.value))}
              className="w-32 accent-navy"
              aria-label="Maximum price per night"
            />
            <span className="sr-only">per night</span>
          </label>
          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink lg:hidden"
          >
            {showMap ? <List className="h-4 w-4" /> : <MapIcon className="h-4 w-4" />} {showMap ? 'Show list' : 'Show map'}
          </button>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_420px] xl:grid-cols-[1fr_480px]">
        <div className={showMap ? 'hidden lg:block' : ''}>
          {results.length ? (
            <div className="grid gap-x-7 gap-y-14 sm:grid-cols-2">
              {results.map((s, i) => (
                <StayCard key={s.slug} stay={s} query={query} active={hovered === s.slug} onHover={setHovered} eager={i < 2} sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" />
              ))}
            </div>
          ) : (
            <div className="rounded-[28px] border border-dashed border-line px-6 py-16 text-center">
              <p className="font-display text-3xl text-ink">No apartments match</p>
              <p className="mt-3 text-text">Try fewer bedrooms, a higher price or fewer guests.</p>
              <button
                type="button"
                onClick={() => {
                  setMinBeds(0)
                  setPriceCap(maxPrice)
                }}
                className="mt-6 font-semibold text-ink underline underline-offset-4"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        <div className={`${showMap ? '' : 'hidden'} lg:block`}>
          <div className="sticky top-[100px] h-[70vh] overflow-hidden rounded-[28px] border border-line lg:h-[calc(100vh-130px)]">
            <LazyStayMap stays={results} activeSlug={hovered} search={qs} />
          </div>
        </div>
      </div>
    </>
  )
}
