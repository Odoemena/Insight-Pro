import Link from 'next/link'
import { ArrowRight, BadgePoundSterling, CalendarCheck, CalendarDays, CreditCard, Headset, KeyRound, Lock, MapPin, Star } from 'lucide-react'
import { SearchBar } from '../../components/booking/SearchBar'
import { ApartmentGrid } from '../../components/stays/ApartmentGrid'
import { LazyStayMap } from '../../components/stays/LazyStayMap'
import { ButtonLink } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'
import { PhotoFrame } from '../../components/ui/PhotoFrame'
import { faqs } from '../../content/pages'
import { nearby } from '../../content/site'
import { Stars } from '../../components/ui/Stars'
import { getSettings, getStays, overallRating } from '../../server/public'

const steps = [
  { icon: CalendarDays, title: 'Choose your dates', body: 'Pop your check-in, check-out and guests into the search. Every apartment shows if it is free, and the full price.' },
  { icon: KeyRound, title: 'Pick your apartment', body: 'Compare photos, amenities and prices, then press “Book now” on the one you love.' },
  { icon: CreditCard, title: 'Pay and relax', body: 'Pay in full or with a deposit. Your confirmation and door code arrive by email.' },
]

const reasonsFor = (freeCancellationDays: number) => [
  { icon: BadgePoundSterling, title: 'No booking fees', body: 'Booking sites add service fees at checkout. We don’t, so the same apartment costs you less.', tint: 'bg-[#FFE3D6]' },
  { icon: CalendarCheck, title: 'Free cancellation', body: `Change of plans? Cancel up to ${freeCancellationDays} days before check-in for a full refund.`, tint: 'bg-[#E3F1E6]' },
  { icon: Lock, title: 'Secure payment', body: 'Card, Apple Pay or Google Pay through Stripe. Pay in full or with a deposit.', tint: 'bg-[#E4ECFB]' },
  { icon: Headset, title: 'Real people', body: 'Questions before or during your stay go straight to the team who look after your apartment.', tint: 'bg-[#FFF0C9]' },
]

// Hero photo: Unsplash (photographer Deborah Cortelazzi), free to use under the Unsplash License
const heroPhoto = {
  src: '/hero/living@1920.webp',
  srcSet: [828, 1280, 1920, 2560].map((w) => `/hero/living@${w}.webp ${w}w`).join(', '),
  width: 2600,
  height: 1734,
  alt: 'Bright open-plan apartment with a kitchen, dining table and red armchair',
}

export default async function Home() {
  const [stays, settings] = await Promise.all([getStays(), getSettings()])
  const reasons = reasonsFor(settings.policy.freeCancellationDays)
  const rating = overallRating(stays) ?? { score: 0, count: 0 }
  return (
    <>
      {/* ---------- Hero with search ---------- */}
      <section className="px-3 pt-3 sm:px-5">
        <div className="relative">
          {/* Only the photo layer is clipped to the rounded corners, so the date picker can open below the hero */}
          <div className="absolute inset-0 overflow-hidden rounded-[32px] bg-ink">
            <PhotoFrame photo={heroPhoto} eager sizes="100vw" className="object-[50%_55%]" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
          </div>
          <Container className="relative flex min-h-[600px] flex-col justify-end pt-28 pb-6 sm:min-h-[640px] sm:pb-8">
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white/20 px-3.5 py-1.5 text-sm font-semibold text-white backdrop-blur-md">
              <Star className="h-4 w-4 fill-gold text-gold" /> {rating.score.toFixed(1)} from {rating.count} guest reviews
            </p>
            <h1 className="mt-4 max-w-3xl text-[2.9rem] leading-[0.95] font-extrabold !text-white sm:text-7xl">Your home in the heart of Birmingham.</h1>
            <p className="mt-4 max-w-xl text-lg text-white/90">Stylish apartments in the Jewellery Quarter. Free parking, self check-in and no booking fees.</p>
            <div className="mt-7 max-w-4xl">
              <SearchBar size="hero" />
            </div>
          </Container>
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
              <span className="font-display text-7xl font-extrabold">{rating.score.toFixed(1)}</span>
              <Stars score={rating.score} empty="dark" className="mb-3" />
            </p>
            <p className="mt-3 text-lg text-white/80">Average guest rating from {rating.count} reviews of our apartments on Airbnb.</p>
            <ButtonLink to="/stays" variant="book" className="mt-6">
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
