import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, Bath, BedDouble, Clock, DoorOpen, Star, Users } from 'lucide-react'
import { LazyStayMap } from '../../../components/stays/LazyStayMap'
import { StayCard } from '../../../components/stays/StayCard'
import { StayDetail } from '../../../components/stays/StayDetail'
import { StayGallery } from '../../../components/stays/StayGallery'
import { Container } from '../../../components/ui/Container'
import { amenities } from '../../../content/amenities'
import { nearby, site } from '../../../content/site'
import { findStay, stays } from '../../../content/stays'
import { formatMoney, fromPrice } from '../../../lib/booking'
import { readSearch } from '../../../lib/search'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export function generateStaticParams() {
  return stays.map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const stay = findStay((await params).slug)
  if (!stay) return {}
  return {
    title: `${stay.name}: ${stay.tagline}`,
    description: `${stay.summary} From ${formatMoney(fromPrice(stay))} a night in ${stay.area}. Book direct with no platform fees.`,
    openGraph: { images: [stay.cover.src.replace('@960', '@1200')] },
  }
}

const SHOWN_AMENITIES = 10

export default async function StayPage({ params, searchParams }: Props) {
  const stay = findStay((await params).slug)
  if (!stay) notFound()
  const query = new URLSearchParams()
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === 'string') query.set(k, v)
  const others = stays.filter((s) => s.slug !== stay.slug).slice(0, 3)

  const facts = [
    { icon: Users, label: `Sleeps ${stay.guests}` },
    { icon: DoorOpen, label: `${stay.bedrooms} ${stay.bedrooms === 1 ? 'bedroom' : 'bedrooms'}` },
    { icon: BedDouble, label: `${stay.beds} beds` },
    { icon: Bath, label: `${stay.bathrooms} bathroom` },
  ]

  // Search engines read this to show the apartment, its price and rating in results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Apartment',
    name: `${stay.name}, ${site.name}`,
    description: stay.summary,
    image: stay.gallery.slice(0, 5).map((p) => p.src),
    numberOfRooms: stay.bedrooms,
    occupancy: { '@type': 'QuantitativeValue', maxValue: stay.guests },
    address: { '@type': 'PostalAddress', addressLocality: site.city, addressRegion: 'West Midlands', addressCountry: 'GB' },
    ...(stay.rating && { aggregateRating: { '@type': 'AggregateRating', ratingValue: stay.rating.score, reviewCount: stay.rating.count } }),
  }

  const amenityItem = (key: (typeof stay.amenities)[number]) => {
    const a = amenities[key]
    return (
      <li key={key} className="flex items-center gap-3 py-2 text-ink">
        <a.icon className="h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.6} /> {a.label}
      </li>
    )
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Container className="pt-8 pb-10">
        <Link href={`/stays${query.size ? `?${query}` : ''}`} className="inline-flex items-center gap-2 text-sm font-semibold text-muted transition-colors hover:text-ink">
          <ArrowLeft className="h-4 w-4" /> All apartments
        </Link>
        <div className="mt-5 mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">{stay.area}</p>
            <h1 className="mt-3 font-display text-5xl leading-none text-ink sm:text-6xl">{stay.name}</h1>
            <p className="mt-3 text-lg text-text">{stay.tagline}</p>
          </div>
          {stay.rating && (
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm text-muted">
              <Star className="h-4 w-4 fill-gold text-gold" />
              <span className="font-bold text-ink">{stay.rating.score.toFixed(2)}</span> · {stay.rating.count} reviews on {stay.rating.source}
            </p>
          )}
        </div>

        <StayGallery stay={stay} />

        <div className="mt-14">
          <StayDetail
            stay={stay}
            initial={readSearch(query)}
            after={
              <>
                <section className="border-t border-line py-12">
                  <h2 className="font-display text-3xl text-ink sm:text-4xl">Where you’ll be</h2>
                  <p className="mt-2 text-text">
                    {stay.area}. The exact address and directions are sent with your booking confirmation.
                  </p>
                  <div className="mt-8 h-[380px] overflow-hidden rounded-[28px] border border-line">
                    <LazyStayMap stays={[stay]} single />
                  </div>
                  <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
                    {nearby.map((n) => (
                      <li key={n.name} className="flex justify-between gap-4 border-b border-line py-3 text-sm">
                        <span className="font-semibold text-ink">{n.name}</span>
                        <span className="text-muted">{n.time}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="border-t border-line py-12">
                  <h2 className="font-display text-3xl text-ink sm:text-4xl">Things to know</h2>
                  <div className="mt-8 grid gap-10 sm:grid-cols-3">
                    <div>
                      <h3 className="eyebrow">Arriving</h3>
                      <ul className="mt-4 space-y-2.5 text-text">
                        <li className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gold-deep" /> Check-in from {site.checkInFrom}
                        </li>
                        <li className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-gold-deep" /> Check-out by {site.checkOutBy}
                        </li>
                        <li>Self check-in with a door code</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="eyebrow">House rules</h3>
                      <ul className="mt-4 space-y-2.5 text-text">
                        {stay.houseRules.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                        <li>Up to {stay.guests} guests</li>
                      </ul>
                    </div>
                    <div>
                      <h3 className="eyebrow">Cancellation</h3>
                      <p className="mt-4 leading-relaxed text-text">
                        Free cancellation up to 14 days before check-in.{' '}
                        <Link href="/policies/cancellation" className="font-semibold text-ink underline underline-offset-4">
                          Read the policy
                        </Link>
                      </p>
                    </div>
                  </div>
                </section>

                <section className="border-t border-line py-12">
                  <h2 className="font-display text-3xl text-ink sm:text-4xl">Guest reviews</h2>
                  {stay.rating && (
                    <p className="mt-4 flex items-center gap-3 text-lg text-text">
                      <Star className="h-6 w-6 fill-gold text-gold" />
                      <span className="font-display text-4xl text-ink">{stay.rating.score.toFixed(2)}</span> from {stay.rating.count} reviews on {stay.rating.source}
                    </p>
                  )}
                  <p className="mt-4 max-w-xl leading-relaxed text-text">
                    Guests who book direct are invited to leave a review after their stay. Their reviews will appear here.
                  </p>
                </section>
              </>
            }
          >
            <div className="flex flex-wrap gap-3">
              {facts.map((f) => (
                <span key={f.label} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink">
                  <f.icon className="h-4 w-4 text-gold-deep" /> {f.label}
                </span>
              ))}
            </div>

            <div className="mt-10 space-y-5 text-[1.05rem] leading-relaxed text-text">
              {stay.description.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {stay.highlights.map((h) => (
                <div key={h.title} className="arch-soft border border-line bg-paper px-5 pt-8 pb-6">
                  <h3 className="font-display text-xl text-ink">{h.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text">{h.body}</p>
                </div>
              ))}
            </div>

            <p className="mt-8 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-semibold text-muted">Perfect for</span>
              {stay.perfectFor.map((p) => (
                <span key={p} className="rounded-full bg-gold-soft/50 px-3 py-1 font-semibold text-gold-deep">
                  {p}
                </span>
              ))}
            </p>

            <section className="mt-12 border-t border-line pt-12">
              <h2 className="font-display text-3xl text-ink sm:text-4xl">What this place offers</h2>
              <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">{stay.amenities.slice(0, SHOWN_AMENITIES).map(amenityItem)}</ul>
              {stay.amenities.length > SHOWN_AMENITIES && (
                <details className="group mt-2">
                  <summary className="inline-flex list-none rounded-full border border-navy/20 px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:border-navy group-open:hidden [&::-webkit-details-marker]:hidden">
                    Show all {stay.amenities.length} amenities
                  </summary>
                  <ul className="grid gap-x-8 sm:grid-cols-2">{stay.amenities.slice(SHOWN_AMENITIES).map(amenityItem)}</ul>
                </details>
              )}
            </section>
          </StayDetail>
        </div>
      </Container>

      <section className="bg-paper py-20">
        <Container>
          <h2 className="font-display text-4xl text-ink">You might also like</h2>
          <div className="mt-10 grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((s) => (
              <StayCard key={s.slug} stay={s} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
