import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Bath, BedDouble, ChevronRight, Clock, DoorOpen, KeyRound, MapPin, Star, Users } from 'lucide-react'
import { LazyStayMap } from '../../../../components/stays/LazyStayMap'
import { StayCard } from '../../../../components/stays/StayCard'
import { StayDetail } from '../../../../components/stays/StayDetail'
import { StayGallery } from '../../../../components/stays/StayGallery'
import { HostCard } from '../../../../components/shared/HostCard'
import { Container } from '../../../../components/ui/Container'
import { amenities } from '../../../../content/amenities'
import { nearby, site } from '../../../../content/site'
import { getSettings, getStay, getStays } from '../../../../server/public'
import { formatMoney, fromPrice, policyOf } from '../../../../lib/booking'
import { formatDate } from '../../../../lib/dates'
import { readSearch } from '../../../../lib/search'
import { Stars } from '../../../../components/ui/Stars'
import type { AmenityKey } from '../../../../types'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const stay = await getStay((await params).slug)
  if (!stay) return {}
  return {
    title: `${stay.name}: ${stay.tagline}`,
    description: `${stay.summary} From ${formatMoney(fromPrice(stay))} a night plus a one-off ${formatMoney(stay.pricing.cleaningFee)} cleaning fee, in ${stay.area}. Book direct with no booking fees.`,
    openGraph: { images: [stay.cover.src.replace('@960', '@1200')] },
  }
}

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'availability', label: 'Availability' },
  { id: 'location', label: 'Location' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'rules', label: 'House rules' },
]

const SHOWN_AMENITIES = 12

export default async function StayPage({ params, searchParams }: Props) {
  const stay = await getStay((await params).slug)
  if (!stay) notFound()
  const query = new URLSearchParams()
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === 'string') query.set(k, v)
  const [stays, settings] = await Promise.all([getStays(), getSettings()])
  const others = stays.filter((s) => s.slug !== stay.slug).slice(0, 3)
  const policy = policyOf(stay)

  const facts = [
    { icon: Users, label: `Up to ${stay.guests} guests` },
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
    // No aggregateRating: the scores come from Airbnb, and Google does not allow marking up ratings collected on another site
  }

  const amenityItem = (key: AmenityKey) => {
    const a = amenities[key]
    return (
      <li key={key} className="flex items-center gap-3 py-2 text-ink">
        <a.icon className="h-5 w-5 shrink-0 text-muted" strokeWidth={1.7} /> {a.label}
      </li>
    )
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <Container className="pt-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted">
          <Link href="/" className="hover:text-ink hover:underline">
            Home
          </Link>
          <ChevronRight className="h-4 w-4" />
          <Link href={`/stays${query.size ? `?${query}` : ''}`} className="hover:text-ink hover:underline">
            Apartments
          </Link>
          <ChevronRight className="h-4 w-4" />
          <span className="font-semibold text-ink">{stay.name}</span>
        </nav>
        <div className="mt-3 mb-5">
          <h1 className="text-3xl font-extrabold sm:text-4xl">
            {stay.name} <span className="font-semibold text-muted">· {stay.tagline}</span>
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-text">
            {stay.rating && (
              <a href="#reviews" className="inline-flex items-center gap-1 font-bold text-ink underline-offset-4 hover:underline">
                <Star className="h-4 w-4 fill-gold text-gold" /> {stay.rating.score.toFixed(1)} · {stay.rating.count} reviews
              </a>
            )}
            <a href="#location" className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
              <MapPin className="h-4 w-4 text-muted" /> {stay.area}
            </a>
          </p>
        </div>
        <StayGallery stay={stay} />
        {!settings.bookings.accepting && (
          <p role="status" className="mt-5 rounded-2xl border border-ink bg-coral-tint px-5 py-4 text-ink">
            {settings.bookings.closedMessage}
          </p>
        )}
      </Container>

      {/* Section tabs, as on Booking.com: jump straight to what you need */}
      <div className="sticky top-[68px] z-30 mt-6 border-b border-line bg-white">
        <Container>
          <nav aria-label="On this page" className="no-scrollbar flex gap-6 overflow-x-auto">
            {TABS.map((t) => (
              <a key={t.id} href={`#${t.id}`} className="shrink-0 border-b-2 border-transparent py-3.5 text-sm font-bold text-muted hover:border-ink hover:text-ink">
                {t.label}
              </a>
            ))}
          </nav>
        </Container>
      </div>

      <Container className="pt-8 pb-24 lg:pb-0">
        <StayDetail
          stay={stay}
          initial={readSearch(query)}
          after={
            <>
              <section id="location" className="scroll-mt-32 border-t border-line py-10">
                <h2 className="text-2xl font-extrabold">Location</h2>
                <p className="mt-1 text-text">{stay.area}. The exact address and directions are sent with your booking confirmation.</p>
                <div className="mt-6 h-[360px] overflow-hidden rounded-2xl border border-line">
                  <LazyStayMap stays={[stay]} single />
                </div>
                <h3 className="mt-6 font-bold">What’s nearby</h3>
                <ul className="mt-2 grid gap-x-8 sm:grid-cols-2">
                  {nearby.map((n) => (
                    <li key={n.name} className="flex justify-between gap-4 border-b border-line py-2.5 text-sm">
                      <span className="text-ink">{n.name}</span>
                      <span className="text-muted">{n.time}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section id="reviews" className="scroll-mt-32 border-t border-line py-10">
                <h2 className="text-2xl font-extrabold">Guest reviews</h2>
                {stay.rating && (
                  <div className="mt-5 flex items-center gap-4">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-2xl font-extrabold text-white">{stay.rating.score.toFixed(1)}</span>
                    <div>
                      <Stars score={stay.rating.score} size="h-4 w-4" />
                      <p className="mt-1 text-sm text-text">
                        {stay.rating.count} reviews on {stay.rating.source}
                      </p>
                    </div>
                  </div>
                )}
                {stay.reviews && stay.reviews.length > 0 ? (
                  <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                    {stay.reviews.slice(0, 6).map((r, i) => (
                      <li key={i} className="rounded-2xl border border-line p-5">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-bold text-ink">{r.name}</p>
                          <Stars score={r.rating} size="h-4 w-4" />
                        </div>
                        {r.stayedOn && <p className="text-xs text-muted">Stayed {formatDate(r.stayedOn, 'long')}</p>}
                        {r.title && <p className="mt-3 font-semibold text-ink">{r.title}</p>}
                        <p className="mt-1 text-sm leading-relaxed text-text">{r.body}</p>
                        {r.reply && (
                          <p className="mt-3 rounded-xl bg-surface px-3 py-2 text-sm text-text">
                            <b className="text-ink">Reply from {site.name}:</b> {r.reply}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-5 max-w-xl rounded-xl bg-surface px-4 py-3 text-sm text-text">
                    Written reviews from our guests will appear here.
                  </p>
                )}
              </section>

              {settings.host?.name && (

                <section id="host" className="scroll-mt-32 border-t border-line py-10">

                  <h2 className="text-2xl font-extrabold">Meet your host</h2>

                  <HostCard settings={settings} className="mt-6" />

                </section>

              )}


              <section id="rules" className="scroll-mt-32 border-t border-line py-10">
                <h2 className="text-2xl font-extrabold">House rules and policies</h2>
                <dl className="mt-6 divide-y divide-line rounded-2xl border border-line">
                  {[
                    { icon: Clock, term: 'Check-in', desc: `From ${policy.checkInFrom}. Self check-in with a door code.` },
                    { icon: Clock, term: 'Check-out', desc: `By ${policy.checkOutBy}.` },
                    {
                      icon: KeyRound,
                      term: 'Cancellation',
                      desc: `Free cancellation up to ${policy.freeCancellationDays} days before check-in.`,
                      link: { href: '/policies/cancellation', label: 'Full policy' },
                    },
                    { icon: Users, term: 'Guests', desc: `Up to ${stay.guests} guests. Only registered guests may stay overnight.` },
                    { icon: DoorOpen, term: 'House rules', desc: stay.houseRules.join('. ') + '.', link: { href: '/policies/house-rules', label: 'All house rules' } },
                  ].map((r) => (
                    <div key={r.term} className="grid gap-1 px-5 py-4 sm:grid-cols-[180px_1fr]">
                      <dt className="inline-flex items-center gap-2 font-bold text-ink">
                        <r.icon className="h-4 w-4 text-muted" /> {r.term}
                      </dt>
                      <dd className="text-text">
                        {r.desc}{' '}
                        {r.link && (
                          <Link href={r.link.href} className="font-semibold text-ink underline underline-offset-4">
                            {r.link.label}
                          </Link>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            </>
          }
        >
          <section id="overview" className="scroll-mt-32">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-ink">
              {facts.map((f) => (
                <li key={f.label} className="inline-flex items-center gap-2 font-semibold">
                  <f.icon className="h-5 w-5 text-muted" /> {f.label}
                </li>
              ))}
            </ul>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {stay.highlights.map((h) => (
                <div key={h.title} className="rounded-2xl bg-white p-4 shadow-[0_6px_18px_-14px_rgb(0_0_0/0.4)]">
                  <h3 className="font-bold">{h.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-text">{h.body}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 space-y-4 leading-relaxed text-text">
              {stay.description.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>

            <p className="mt-6 flex flex-wrap items-center gap-2 text-sm">
              <span className="font-bold text-ink">Great for:</span>
              {stay.perfectFor.map((p) => (
                <span key={p} className="rounded-full bg-surface px-3 py-1 font-semibold text-ink">
                  {p}
                </span>
              ))}
            </p>
          </section>

          <section id="amenities" className="mt-10 scroll-mt-32 border-t border-line py-10">
            <h2 className="text-2xl font-extrabold">What this apartment offers</h2>
            <ul className="mt-5 grid gap-x-8 sm:grid-cols-2">{stay.amenities.slice(0, SHOWN_AMENITIES).map(amenityItem)}</ul>
            {stay.amenities.length > SHOWN_AMENITIES && (
              <details className="group mt-3">
                <summary className="inline-flex h-11 list-none items-center rounded-full border-2 border-ink px-5 text-sm font-bold text-ink hover:bg-surface group-open:hidden [&::-webkit-details-marker]:hidden">
                  Show all {stay.amenities.length} amenities
                </summary>
                <ul className="grid gap-x-8 sm:grid-cols-2">{stay.amenities.slice(SHOWN_AMENITIES).map(amenityItem)}</ul>
              </details>
            )}
          </section>
        </StayDetail>
      </Container>

      <section className="mt-6 border-t border-line bg-surface py-14">
        <Container>
          <h2 className="text-2xl font-extrabold">Other apartments you might like</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((s) => (
              <StayCard key={s.slug} stay={s} query={readSearch(query)} />
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
