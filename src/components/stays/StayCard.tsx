'use client'

import { ArrowUpRight, BedDouble, Car, Check, KeyRound, PawPrint, Star, Users } from 'lucide-react'
import Link from 'next/link'
import { availabilityNote, cleaningNote, formatMoney, freeCancellationUntil, fromPrice, quote, stayIssue } from '../../lib/booking'
import { daysBetween, formatDate } from '../../lib/dates'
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
  const issue = dated ? stayIssue(stay, dated.checkIn, dated.checkOut) : null
  // Free but shorter than the minimum stay: offer the shortest stay that works, from the same check-in
  const longer = dated && issue?.kind === 'min-nights' && issue.extendTo ? { checkIn: dated.checkIn, checkOut: issue.extendTo } : null
  /** The dates this card prices and links to: the guest's own, or the longer stay */
  const bookable = issue ? longer : dated
  /** Nothing can be booked from the guest's check-in */
  const problem = !!dated && !bookable
  const issueLabel = issue?.kind === 'min-nights' ? `Minimum stay ${issue.minNights} nights` : issue?.kind === 'booked' ? 'Booked for your dates' : 'Not available for your dates'
  const issueColour = issue?.kind === 'min-nights' ? 'text-ink' : 'text-danger'
  const price = bookable ? quote(stay, bookable.checkIn, bookable.checkOut) : null
  const freeUntil = bookable ? freeCancellationUntil(bookable.checkIn, stay) : null
  const href = `/stays/${stay.slug}${searchString(bookable ? { ...query, ...bookable } : (query ?? {}))}${bookable ? '' : '#availability'}`
  const bookLabel = longer ? `Book ${daysBetween(longer.checkIn, longer.checkOut)} nights` : 'Book now'
  const row = layout === 'row'
  /** Without dates: when the apartment is next free, so a booked one is clear at a glance */
  const availability = dated ? null : availabilityNote(stay)
  const photos = stay.gallery.slice(0, PHOTOS_IN_CARD)

  // Grid: a grey tile with an amber price tag and a round arrow button
  if (!row) {
    return (
      <Link
        href={href}
        onMouseEnter={() => onHover?.(stay.slug)}
        onMouseLeave={() => onHover?.(null)}
        className="group block rounded-[28px] bg-surface p-2 transition-[background-color,box-shadow,translate] duration-200 hover:bg-[#e2e2dc] hover:shadow-[0_14px_30px_-12px_rgb(11_11_15_/_0.25)] focus-visible:bg-[#e2e2dc] motion-safe:hover:-translate-y-1"
      >
        <div className="relative">
          <PhotoCarousel photos={photos} eager={eager} sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw" className="aspect-[4/3] w-full rounded-[22px]" />
          <span className="absolute top-3 right-3 rounded-full bg-amber px-3 py-1 text-xs font-extrabold text-ink">
            {price ? `${formatMoney(price.total)} total` : `from ${formatMoney(fromPrice(stay))}/night`}
          </span>
          {stay.amenities.includes('parking') && (
            <span className="absolute top-3 left-3 rounded-full bg-ink px-3 py-1 text-xs font-bold text-white">Free parking</span>
          )}
          {issue && <span className={`absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-bold ${issueColour}`}>{issueLabel}</span>}
          {availability && (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">
              <AvailabilityDot free={availability.free} /> {availability.label}
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-end justify-between gap-3 p-3">
          <div className="min-w-0">
            <h3 className="text-lg leading-tight font-bold">{stay.name}</h3>
            <p className="mt-0.5 text-sm whitespace-nowrap text-muted">
              {stay.bedrooms} {stay.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · sleeps {stay.guests}
              {stay.rating && (
                <>
                  {' '}
                  · <Star className="inline h-3.5 w-3.5 -translate-y-px fill-amber text-amber" /> {stay.rating.score.toFixed(1)} ({stay.rating.count})
                </>
              )}
            </p>
            {!price && <p className="text-xs text-muted">{cleaningNote(stay)}</p>}
          </div>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink py-1 pr-1 pl-4 text-sm font-bold text-white">
            {price ? bookLabel : 'Check dates'}
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber text-ink transition-transform group-hover:rotate-45">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </span>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={href}
      onMouseEnter={() => onHover?.(stay.slug)}
      onMouseLeave={() => onHover?.(null)}
      className={`group flex flex-col overflow-hidden rounded-3xl bg-white p-2 shadow-[0_10px_30px_-20px_rgb(0_0_0/0.35)] ring-2 transition-shadow hover:shadow-[0_16px_40px_-18px_rgb(0_0_0/0.4)] sm:flex-row ${
        active ? 'ring-ink' : 'ring-transparent'
      }`}
    >
      <PhotoCarousel
        photos={photos}
        eager={eager}
        sizes="(min-width: 640px) 300px, 100vw"
        className="aspect-[4/3] w-full shrink-0 rounded-2xl sm:aspect-auto sm:h-[240px] sm:w-[300px]"
      />

      <div className={`flex flex-1 flex-col p-4 sm:p-5 ${row ? 'sm:flex-row sm:gap-6' : ''}`}>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-lg leading-snug font-bold group-hover:underline">{stay.name}</h3>
            {stay.rating && (
              <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-ink">
                <Star className="h-4 w-4 fill-gold text-gold" /> {stay.rating.score.toFixed(1)}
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
              <p className={`text-sm font-bold ${issueColour}`}>{issueLabel}</p>
            ) : price ? (
              <>
                {longer && <p className="text-sm font-bold text-ink">{issueLabel}</p>}
                <p className="text-xs text-muted">
                  {price.nights} nights, {formatDate(bookable!.checkIn)} – {formatDate(bookable!.checkOut)}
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
                <p className="text-xs text-muted">{cleaningNote(stay)}</p>
                {availability && <AvailabilityText note={availability} />}
              </>
            )}
          </div>
          <span
            className={`inline-flex h-11 shrink-0 items-center justify-center rounded-full px-5 text-sm font-bold transition-colors ${
              problem ? 'border border-line-strong text-ink' : 'bg-coral text-white group-hover:bg-coral-hover'
            } ${row ? 'sm:mt-3 sm:w-full' : ''}`}
          >
            {problem ? 'See other dates' : price ? bookLabel : 'See availability'}
          </span>
        </div>
      </div>
    </Link>
  )
}

/** Green dot when free tonight or tomorrow; otherwise when it is next free */
function AvailabilityDot({ free }: { free: boolean }) {
  return <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${free ? 'bg-ok' : 'bg-muted'}`} />
}

function AvailabilityText({ note }: { note: { label: string; free: boolean } }) {
  return (
    <p className={`mt-1 inline-flex items-center gap-1.5 text-xs font-semibold ${note.free ? 'text-ok' : 'text-ink'}`}>
      <AvailabilityDot free={note.free} /> {note.label}
    </p>
  )
}
