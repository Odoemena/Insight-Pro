import Link from 'next/link'
import { ArrowRight, BadgePoundSterling, CalendarCheck, CalendarDays, CreditCard, Headset, KeyRound, Lock, MapPin, ShieldCheck, Star } from 'lucide-react'
import { SearchBar } from '../components/booking/SearchBar'
import { ApartmentGrid } from '../components/stays/ApartmentGrid'
import { LazyStayMap } from '../components/stays/LazyStayMap'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { PhotoFrame } from '../components/ui/PhotoFrame'
import { faqs } from '../content/pages'
import { nearby, site } from '../content/site'
import { overallRating, stays } from '../content/stays'

const steps = [
  { icon: CalendarDays, title: 'Choose your dates', body: 'Enter check-in, check-out and guests above. Every apartment shows whether it is free and the full price.' },
  { icon: KeyRound, title: 'Pick an apartment', body: 'Compare photos, amenities and prices, then press “Book now” on the one you like.' },
  { icon: CreditCard, title: 'Pay securely', body: 'Add your details and pay in full or with a deposit. Your confirmation and door code arrive by email.' },
]

const reasons = [
  { icon: BadgePoundSterling, title: 'No booking fees', body: 'Booking sites add service fees at checkout. We do not, so the same apartment costs you less.' },
  { icon: CalendarCheck, title: `Free cancellation`, body: `Cancel up to ${site.freeCancellationDays} days before check-in for a full refund.` },
  { icon: Lock, title: 'Secure payment', body: 'Card, Apple Pay or Google Pay through Stripe. Pay in full or with a deposit.' },
  { icon: Headset, title: 'Talk to us directly', body: 'Questions before or during your stay go straight to the people who look after your apartment.' },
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
      <section className="px-3 pt-3 sm:px-5">
        <div className="relative">
          {/* Only the photo layer is clipped to the rounded corners, so the date picker can open below the hero */}
          <div className="absolute inset-0 overflow-hidden rounded-3xl bg-navy">
            <PhotoFrame photo={heroPhoto} eager sizes="100vw" className="object-[50%_55%]" />
            {/* Shade only behind the text and search, so the room itself stays bright */}
            <div className="absolute inset-0 bg-gradient-to-r from-navy/80 via-navy/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-navy/75 to-transparent" />
          </div>
          <Container className="relative flex min-h-[560px] flex-col justify-end pt-24 pb-8 sm:min-h-[600px] sm:pb-10">
            <p className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur">
              <MapPin className="h-4 w-4 text-gold" /> {site.area}, {site.city}
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl leading-[1.08] font-extrabold !text-white sm:text-6xl">Serviced apartments in the heart of Birmingham</h1>
            <p className="mt-4 max-w-2xl text-lg text-white/85">Free parking, fast WiFi and self check-in. Book direct for the best price, with no booking fees.</p>
            <div className="mt-8 max-w-5xl">
              <SearchBar size="hero" />
            </div>
          </Container>
        </div>
      </section>

      {/* ---------- Trust strip ---------- */}
      <Container>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3 border-b border-line py-5 text-sm font-semibold text-ink lg:grid-cols-4">
          <li className="inline-flex items-center gap-2">
            <Star className="h-5 w-5 fill-gold text-gold" /> {overallRating.score.toFixed(1)} from {overallRating.count} guest reviews
          </li>
          <li className="inline-flex items-center gap-2">
            <BadgePoundSterling className="h-5 w-5 text-gold-deep" /> No booking fees
          </li>
          <li className="inline-flex items-center gap-2">
            <CalendarCheck className="h-5 w-5 text-gold-deep" /> Free cancellation up to {site.freeCancellationDays} days
          </li>
          <li className="inline-flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-gold-deep" /> Secure payment by Stripe
          </li>
        </ul>
      </Container>

      {/* ---------- How booking works ---------- */}
      <Container className="pt-14">
        <h2 className="text-2xl font-extrabold sm:text-3xl">Book in three easy steps</h2>
        <ol className="mt-6 grid gap-4 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-2xl border border-line p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-tint text-lg font-extrabold text-gold-deep">{i + 1}</span>
              <div>
                <h3 className="font-bold">{s.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-text">{s.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>

      {/* ---------- Apartments ---------- */}
      <Container className="pt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Our apartments</h2>
            <p className="mt-1 text-text">Entire apartments for 1 to 6 guests, all in the Jewellery Quarter.</p>
          </div>
          <ButtonLink to="/stays" variant="outline" size="sm">
            See all with map <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
        <div className="mt-6">
          <ApartmentGrid stays={stays} />
        </div>
      </Container>

      {/* ---------- Why book direct ---------- */}
      <section className="mt-20 bg-surface py-16">
        <Container>
          <h2 className="text-2xl font-extrabold sm:text-3xl">Why book direct with {site.name}?</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((r) => (
              <div key={r.title} className="rounded-2xl bg-white p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-gold">
                  <r.icon className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <h3 className="mt-5 text-lg font-bold">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-text">{r.body}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- Location ---------- */}
      <Container className="pt-20">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-start">
          <div className="h-[420px] overflow-hidden rounded-2xl border border-line">
            <LazyStayMap stays={stays} />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">A great base for Birmingham</h2>
            <p className="mt-2 text-text">
              The Jewellery Quarter is full of independent cafés, restaurants and red-brick character, with quick links to the city centre.
            </p>
            <ul className="mt-6 divide-y divide-line rounded-2xl border border-line">
              {nearby.map((n) => (
                <li key={n.name} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="inline-flex items-center gap-2 font-semibold text-ink">
                    <MapPin className="h-4 w-4 text-gold-deep" /> {n.name}
                  </span>
                  <span className="text-muted">{n.time}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>

      {/* ---------- Ratings ---------- */}
      <Container className="pt-20">
        <div className="grid gap-8 rounded-3xl bg-navy p-8 text-white sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p className="flex items-end gap-3">
              <span className="text-6xl font-extrabold">{overallRating.score.toFixed(1)}</span>
              <span className="mb-2 flex gap-0.5">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-5 w-5 fill-gold text-gold" />
                ))}
              </span>
            </p>
            <p className="mt-3 text-white/80">Average guest rating from {overallRating.count} reviews of our apartments on Airbnb.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {stays.map((s) => (
              <Link key={s.slug} href={`/stays/${s.slug}`} className="flex items-center gap-3 rounded-xl bg-white/[0.07] p-3 hover:bg-white/[0.12]">
                <span className="h-14 w-16 shrink-0 overflow-hidden rounded-lg">
                  <PhotoFrame photo={{ ...s.cover, alt: '' }} sizes="64px" />
                </span>
                <span>
                  <span className="block font-bold">{s.name}</span>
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
      <Container className="pt-20">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Frequently asked questions</h2>
            <p className="mt-2 text-text">Everything about booking, paying and arriving.</p>
            <ButtonLink to="/faqs" variant="outline" size="sm" className="mt-5">
              All FAQs <ArrowRight className="h-4 w-4" />
            </ButtonLink>
          </div>
          <div className="divide-y divide-line rounded-2xl border border-line">
            {faqs[0].items
              .slice(0, 3)
              .concat(faqs[1].items.slice(1, 3))
              .map((f) => (
                <details key={f.q} className="group px-5">
                  <summary className="flex list-none items-center justify-between gap-6 py-4 font-bold text-ink [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="text-xl text-muted transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="pb-4 leading-relaxed text-text">{f.a}</p>
                </details>
              ))}
          </div>
        </div>
      </Container>
    </>
  )
}
