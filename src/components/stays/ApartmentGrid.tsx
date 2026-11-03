'use client'

import { useState } from 'react'
import type { Stay } from '../../types'
import { StayCard } from './StayCard'

const FILTERS: { label: string; test: (s: Stay) => boolean }[] = [
  { label: 'All apartments', test: () => true },
  { label: '1 bedroom', test: (s) => s.bedrooms === 1 },
  { label: '2 bedrooms', test: (s) => s.bedrooms === 2 },
  { label: '3 bedrooms', test: (s) => s.bedrooms >= 3 },
  { label: 'Pet friendly', test: (s) => s.amenities.includes('pets') },
  { label: 'Workspace', test: (s) => s.amenities.includes('workspace') },
]

/** The apartments with quick filter chips, as on Kasa and Airbnb */
export function ApartmentGrid({ stays }: { stays: Stay[] }) {
  const [filter, setFilter] = useState(0)
  const shown = stays.filter(FILTERS[filter].test)
  return (
    <>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter apartments">
        {FILTERS.map((f, i) => {
          const count = stays.filter(f.test).length
          return (
            <button
              key={f.label}
              type="button"
              onClick={() => setFilter(i)}
              aria-pressed={filter === i}
              disabled={count === 0}
              className={`h-10 shrink-0 rounded-full border px-4 text-sm font-semibold transition-colors disabled:opacity-40 ${
                filter === i ? 'border-navy bg-navy text-white' : 'border-line-strong text-ink hover:border-ink'
              }`}
            >
              {f.label}
            </button>
          )
        })}
      </div>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((s) => (
          <StayCard key={s.slug} stay={s} />
        ))}
      </div>
    </>
  )
}
