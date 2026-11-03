'use client'

import { BedDouble, Car, Check, KeyRound, PawPrint, Star, Users } from 'lucide-react'
import Link from 'next/link'
import { formatMoney, freeCancellationUntil, fromPrice, quote, rangeProblem } from '../../lib/booking'
import { formatDate } from '../../lib/dates'
import { searchString } from '../../lib/search'
import type { SearchQuery, Stay } from '../../types'
import { PhotoCarousel } from './PhotoCarousel'

type Props = {
  stay: Stay
  query?: SearchQuery
  /** `grid`: photo on top (home page). `row`: photo beside the details (search results). */
  layout?: 'grid' | 'row'
  /** Highlights the card while its pin is hovered on the map, and the pin while the card is hovered */
  active?: boolean
  onHover?: (slug: string | null) => void
  eager?: boolean
}

const PHOTOS_IN_CARD = 5

/** Up to three short reasons to pick this apartment, shown as ticks */
function perks(stay: Stay) {
  const list: { icon: typeof Car; label: string }[] = []
  if (stay.amenities.includes('parking')) list.push({ icon: Car, label: 'Free parking' })
  if (stay.amenities.includes('self-check-in')) list.push({ icon: KeyRound, label: 'Self check-in' })
  if (stay.amenities.includes('pets')) list.push({ icon: PawPrint, label: 'Pet friendly' })
  return list.slice(0, 3)
}

export function StayCard({ stay, query, layout = 'grid', active, onHover, eager }: Props) {
  const dated = query?.checkIn && query.checkOut ? { checkIn: query.checkIn, checkOut: query.checkOut } : null
  const problem = dated ? rangeProblem(stay, dated.checkIn, dated.checkOut) : null
  const price = dated && !problem ? quote(stay, dated.checkIn, dated.checkOut) : null
  const freeUntil = dated && !problem ? freeCancellationUntil(dated.checkIn) : null
  const href = `/stays/${stay.slug}${searchString(query ?? {})}${dated && !problem ? '' : '#availability'}`
  const row = layout === 'row'
  const photos = stay.gallery.slice(0, PHOTOS_IN_CARD)

  return (
    <Link
      href={href}
      onMouseEnter={() => onHover?.(stay.slug)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex overflow-hidden rounded-2xl border bg-white transition-shadow hover:shadow-[0_12px_40px_-16px_rgb(16_27_55/0.35)] ${
        active ? 'border-ink' : 'border-line'
      } ${row ? 'flex-col sm:flex-row' : 'flex-col'}`}
    >
      <PhotoCarousel
        photos={photos}
        eager={eager}
        sizes={row ? '(min-width: 640px) 300px, 100vw' : '(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw'}
        className={row ? 'aspect-[4/3] w-full shrink-0 sm:aspect-auto sm:h-[250px] sm:w-[300px]' : 'aspect-[4/3] w-full'}
      />

      <div className={`flex flex-1 flex-col p-4 sm:p-5 ${row ? 'sm:flex-row sm:gap-6' : ''}`}>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg leading-snug font-bold group-hover:underline">{stay.name}</h3>
            {stay.rating && (
              <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-ink">
                <Star className="h-4 w-4 fill-gold text-gold" /> {stay.rating.score.toFixed(2)}
                <span className="font-medium text-muted">({stay.rating.count})</span>
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-muted">{stay.tagline}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text">
            <span className="inline-flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-muted" /> {stay.bedrooms} {stay.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · {stay.beds} beds
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-muted" /> Up to {stay.guests} guests
            </span>
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            {perks(stay).map((p) => (
              <li key={p.label} className="inline-flex items-center gap-1.5 text-sm font-semibold text-ok">
                <Check className="h-4 w-4" /> {p.label}
              </li>
            ))}
          </ul>
        </div>

        <div
          className={`mt-4 flex items-end justify-between gap-3 border-t border-line pt-4 ${
            row ? 'sm:mt-0 sm:w-48 sm:flex-col sm:items-end sm:justify-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6 sm:text-right' : ''
          }`}
        >
          <div>
            {problem ? (
              <p className="text-sm font-bold text-danger">Not available for your dates</p>
            ) : price ? (
              <>
                <p className="text-xs text-muted">
                  {price.nights} nights, {formatDate(dated!.checkIn)} – {formatDate(dated!.checkOut)}
                </p>
                <p className="text-xl font-extrabold text-ink">{formatMoney(price.total)}</p>
                <p className="text-xs text-muted">total incl. cleaning</p>
                {freeUntil && <p className="mt-1 text-xs font-semibold text-ok">Free cancellation</p>}
              </>
            ) : (
              <>
                <p className="text-xs text-muted">from</p>
                <p className="text-xl font-extrabold text-ink">
                  {formatMoney(fromPrice(stay))} <span className="text-sm font-medium text-muted">/ night</span>
                </p>
              </>
            )}
          </div>
          <span
            className={`inline-flex h-11 shrink-0 items-center justify-center rounded-xl px-4 text-sm font-bold transition-colors ${
              problem ? 'border border-line-strong text-ink' : 'bg-gold text-navy group-hover:bg-gold-hover'
            } ${row ? 'sm:mt-3 sm:w-full' : ''}`}
          >
            {problem ? 'See other dates' : price ? 'Book now' : 'See availability'}
          </span>
        </div>
      </div>
    </Link>
  )
}
