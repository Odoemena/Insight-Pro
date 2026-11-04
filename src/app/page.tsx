import Link from 'next/link'
import { ArrowRight, BadgePoundSterling, CalendarCheck, CalendarDays, CreditCard, Headset, KeyRound, Lock, MapPin, Star } from 'lucide-react'
import { SearchBar } from '../components/booking/SearchBar'
import { ApartmentGrid } from '../components/stays/ApartmentGrid'
import { LazyStayMap } from '../components/stays/LazyStayMap'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { PhotoFrame } from '../components/ui/PhotoFrame'
import { faqs } from '../content/pages'
import { nearby, site } from '../content/site'
import { overallRating, stays } from '../content/stays'
import { formatMoney, fromPrice } from '../lib/booking'

const steps = [
  { icon: CalendarDays, title: 'Choose your dates', body: 'Pop your check-in, check-out and guests into the search. Every apartment shows if it is free, and the full price.' },
  { icon: KeyRound, title: 'Pick your apartment', body: 'Compare photos, amenities and prices, then press “Book now” on the one you love.' },
  { icon: CreditCard, title: 'Pay and relax', body: 'Pay in full or with a deposit. Your confirmation and door code arrive by email.' },
]

const reasons = [
  { icon: BadgePoundSterling, title: 'No booking fees', body: 'Booking sites add service fees at checkout. We don’t, so the same apartment costs you less.', tint: 'bg-amber' },
  { icon: CalendarCheck, title: 'Free cancellation', body: `Change of plans? Cancel up to ${site.freeCancellationDays} days before check-in for a full refund.`, tint: 'bg-surface' },
  { icon: Lock, title: 'Secure payment', body: 'Card, Apple Pay or Google Pay through Stripe. Pay in full or with a deposit.', tint: 'bg-surface' },
  { icon: Headset, title: 'Real people', body: 'Questions before or during your stay go straight to the team who look after your apartment.', tint: 'bg-coral-tint' },
]

// Hero photo: Unsplash (photographer Deborah Cortelazzi), free to use under the Unsplash License
const heroPhoto = {
  src: '/hero/living@1920.webp',
  srcSet: [828, 1280, 1920, 2560].map((w) => `/hero/living@${w}.webp ${w}w`).join(', '),
  width: 2600,
  height: 1734,
  alt: 'Bright open-plan apartment with a kitchen, dining table and red armchair',
}

export default function Home() {
  return (
    <>
      {/* ---------- Hero with search ---------- */}
      <section className="mx-auto max-w-[1400px] px-3 pt-3 sm:px-5">
        {/* A mosaic: the headline block, three photos and the rating tile */}
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-12 lg:grid-rows-[280px_280px]">
          <div className="flex min-w-0 flex-col justify-between gap-10 rounded-[28px] bg-amber p-7 sm:p-9 lg:col-span-5 lg:row-span-2">
            <p className="inline-flex items-center gap-2 text-xs font-bold tracking-widest text-ink uppercase sm:text-sm">
              <MapPin className="h-4 w-4" /> {site.area} · {site.city}
            </p>
            <div>
              {/* This typeface is very wide, so the headline uses short words that can stay big */}
              <h1 className="text-[13vw] leading-[0.9] font-extrabold uppercase sm:text-[5rem] lg:text-[3.6rem] xl:text-[4.8rem]">
                Your
                <br />
                city
                <br />
                home.
              </h1>
              <p className="mt-5 max-w-sm text-lg font-medium text-ink">
                Stylish apartments in Birmingham’s Jewellery Quarter, minutes from the city centre. Free parking, self check-in and no booking fees.
              </p>
            </div>
          </div>
          <div className="relative h-60 overflow-hidden rounded-[28px] sm:h-72 lg:col-span-4 lg:h-auto">
            <PhotoFrame photo={heroPhoto} eager sizes="(min-width: 1024px) 460px, 100vw" />
          </div>
          <Link href={`/stays/${stays[0].slug}`} className="group relative hidden overflow-hidden rounded-[28px] sm:block sm:h-72 lg:col-span-3 lg:h-auto">
            <PhotoFrame photo={stays[0].gallery[1]} eager sizes="(min-width: 1024px) 340px, 50vw" className="transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">
              {stays[0].name} · from {formatMoney(fromPrice(stays[0]))}
            </span>
          </Link>
          <Link href={`/stays/${stays[2].slug}`} className="group relative hidden overflow-hidden rounded-[28px] sm:block sm:h-72 lg:col-span-3 lg:h-auto">
            <PhotoFrame photo={stays[2].cover} eager sizes="(min-width: 1024px) 340px, 50vw" className="transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-ink">
              {stays[2].name} · from {formatMoney(fromPrice(stays[2]))}
            </span>
          </Link>
          <div className="flex flex-col justify-between gap-6 rounded-[28px] bg-ink p-7 text-white lg:col-span-4">
            <p className="flex items-end gap-3">
              <span className="font-display text-7xl leading-none font-extrabold">{overallRating.score.toFixed(1)}</span>
              <span className="mb-1 text-sm text-white/70">from {overallRating.count} guest reviews</span>
            </p>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="h-6 w-6 fill-amber text-amber" />
              ))}
            </div>
          </div>
        </div>
        <div className="relative z-10 mt-3">
          <SearchBar size="hero" />
        </div>
      </section>

      {/* ---------- How booking works ---------- */}
      <Container className="pt-16">
        <h2 className="text-3xl font-extrabold sm:text-4xl">Booking takes a minute</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="relative overflow-hidden rounded-3xl bg-white p-6 shadow-[0_10px_30px_-20px_rgb(0_0_0/0.35)]">
              <span className="absolute -top-4 -right-1 font-display text-[7rem] leading-none font-extrabold text-coral-tint">{i + 1}</span>
              <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-coral text-white">
                <s.icon className="h-5 w-5" />
              </span>
              <h3 className="relative mt-5 text-xl font-bold">{s.title}</h3>
              <p className="relative mt-1.5 leading-relaxed text-text">{s.body}</p>
            </li>
          ))}
        </ol>
      </Container>

      {/* ---------- Apartments ---------- */}
      <Container className="pt-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Pick your place</h2>
            <p className="mt-1 text-text">Entire apartments for 1 to 6 guests, all in the Jewellery Quarter.</p>
          </div>
          <ButtonLink to="/stays" variant="outline" size="sm">
            See them on a map <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
        <div className="mt-6">
          <ApartmentGrid stays={stays} />
        </div>
      </Container>

      {/* ---------- Why book direct ---------- */}
      <Container className="pt-24">
        <h2 className="text-3xl font-extrabold sm:text-4xl">Why book with us directly?</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((r) => (
            <div key={r.title} className={`rounded-3xl p-6 ${r.tint}`}>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-ink">
                <r.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-6 text-xl font-bold">{r.title}</h3>
              <p className="mt-2 leading-relaxed text-text">{r.body}</p>
            </div>
          ))}
        </div>
      </Container>

      {/* ---------- Location ---------- */}
      <Container className="pt-24">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-center">
          <div className="h-[440px] overflow-hidden rounded-[32px]">
            <LazyStayMap stays={stays} />
          </div>
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Everything’s close by</h2>
            <p className="mt-2 text-lg text-text">
              The Jewellery Quarter is full of independent cafés, restaurants and red-brick character, with quick links to the city centre.
            </p>
            <ul className="mt-6 space-y-2">
              {nearby.map((n) => (
                <li key={n.name} className="flex items-center justify-between gap-4 rounded-full bg-white px-5 py-3 text-sm shadow-[0_6px_18px_-14px_rgb(0_0_0/0.4)]">
                  <span className="inline-flex items-center gap-2 font-semibold text-ink">
                    <MapPin className="h-4 w-4 text-coral" /> {n.name}
                  </span>
                  <span className="font-medium text-muted">{n.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      {/* ---------- Ratings ---------- */}
      <Container className="pt-24">
        <div className="grid gap-8 rounded-[32px] bg-ink p-8 text-white sm:p-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="flex items-end gap-3">
              <span className="font-display text-7xl font-extrabold">{overallRating.score.toFixed(1)}</span>
              <span className="mb-3 flex gap-0.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-gold text-gold" />
                ))}
              </span>
            </p>
            <p className="mt-3 text-lg text-white/80">Average guest rating from {overallRating.count} reviews of our apartments on Airbnb.</p>
            <ButtonLink to="/stays" variant="amber" className="mt-6">
              Find your dates
            </ButtonLink>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {stays.map((s) => (
              <Link key={s.slug} href={`/stays/${s.slug}`} className="flex items-center gap-3 rounded-2xl bg-white/[0.07] p-3 transition-colors hover:bg-white/[0.14]">
                <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                  <PhotoFrame photo={{ ...s.cover, alt: '' }} sizes="64px" />
                </span>
                <span>
                  <span className="block font-display text-lg font-bold">{s.name}</span>
                  {s.rating && (
                    <span className="inline-flex items-center gap-1 text-sm text-white/75">
                      <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {s.rating.score.toFixed(2)} · {s.rating.count} reviews
                    </span>
                  )}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </Container>

      {/* ---------- Questions ---------- */}
      <Container className="pt-24">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Good to know</h2>
            <p className="mt-2 text-text">Everything about booking, paying and arriving.</p>
            <ButtonLink to="/faqs" variant="outline" size="sm" className="mt-5">
              All questions <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="space-y-3">
            {faqs[0].items
              .slice(0, 3)
              .concat(faqs[1].items.slice(1, 3))
              .map((f) => (
                <details key={f.q} className="group rounded-3xl bg-white px-6 shadow-[0_6px_18px_-14px_rgb(0_0_0/0.4)]">
                  <summary className="flex list-none items-center justify-between gap-6 py-5 font-display text-lg font-bold text-ink [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-lg text-ink transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-5 leading-relaxed text-text">{f.a}</p>
                </details>
              ))}
          </div>
        </div>
      </Container>
    </>
  )
}
