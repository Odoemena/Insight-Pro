'use client'

import { BedDouble, Star, Users } from 'lucide-react'
import Link from 'next/link'
import { formatMoney, fromPrice, quote, rangeProblem } from '../../lib/booking'
import { searchString } from '../../lib/search'
import type { SearchQuery, Stay } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'

type Props = {
  stay: Stay
  query?: SearchQuery
  /** Highlights the card when its pin is hovered on the map */
  active?: boolean
  onHover?: (slug: string | null) => void
  sizes?: string
  eager?: boolean
}

export function StayCard({ stay, query, active, onHover, sizes = '(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw', eager }: Props) {
  const dated = query?.checkIn && query.checkOut ? { checkIn: query.checkIn, checkOut: query.checkOut } : null
  const problem = dated ? rangeProblem(stay, dated.checkIn, dated.checkOut) : null
  const price = dated && !problem ? quote(stay, dated.checkIn, dated.checkOut) : null
  const second = stay.gallery[1] ?? stay.cover

  return (
    <Link
      href={`/stays/${stay.slug}${searchString(query ?? {})}`}
      onMouseEnter={() => onHover?.(stay.slug)}
      onMouseLeave={() => onHover?.(null)}
      className="group block"
    >
      <div
        className={`arch relative aspect-[4/5] overflow-hidden bg-sand transition-shadow duration-500 ${
          active ? 'shadow-[0_0_0_3px_var(--color-gold)]' : ''
        }`}
      >
        <div className="absolute inset-0 transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.04]">
          <PhotoFrame photo={stay.cover} sizes={sizes} eager={eager} />
        </div>
        {/* A second photo fades in on hover, to hint at the rest of the apartment */}
        <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100">
          <PhotoFrame photo={{ ...second, alt: '' }} sizes={sizes} />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-navy/55 to-transparent" />
        {stay.rating && (
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-cream/95 px-3 py-1 text-sm font-bold text-ink">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" />
            {stay.rating.score.toFixed(2)}
            <span className="font-medium text-muted">({stay.rating.count})</span>
          </span>
        )}
        {dated && (
          <span
            className={`absolute right-4 bottom-4 rounded-full px-3 py-1 text-xs font-bold ${
              problem ? 'bg-cream/95 text-danger' : 'bg-ok text-white'
            }`}
          >
            {problem ? 'Not available' : 'Available'}
          </span>
        )}
      </div>

      <div className="mt-5 px-1">
        <h3 className="font-display text-[1.7rem] leading-tight text-ink transition-colors group-hover:text-gold-deep">{stay.name}</h3>
        <p className="mt-1 text-text">{stay.tagline}</p>
        <p className="mt-3 text-sm text-muted">
          {price ? (
            <>
              <span className="text-lg font-bold text-ink">{formatMoney(price.total)}</span> total
            </>
          ) : (
            <>
              from <span className="text-lg font-bold text-ink">{formatMoney(fromPrice(stay))}</span> / night
            </>
          )}
        </p>
        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-4 w-4" /> {stay.bedrooms} {stay.bedrooms === 1 ? 'bedroom' : 'bedrooms'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="h-4 w-4" /> Sleeps {stay.guests}
          </span>
          {price && <span>{price.nights} nights</span>}
        </p>
      </div>
    </Link>
  )
}
