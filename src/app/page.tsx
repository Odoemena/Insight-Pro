import Link from 'next/link'
import { ArrowRight, BadgePoundSterling, KeyRound, MapPin, MessagesSquare, ShieldCheck, Star } from 'lucide-react'
import { SearchBar } from '../components/booking/SearchBar'
import { StayCard } from '../components/stays/StayCard'
import { ButtonLink } from '../components/ui/Button'
import { Container } from '../components/ui/Container'
import { PhotoFrame } from '../components/ui/PhotoFrame'
import { Reveal } from '../components/ui/Reveal'
import { SectionIntro } from '../components/ui/SectionIntro'
import { faqs } from '../content/pages'
import { nearby, site } from '../content/site'
import { findStay, overallRating, stays } from '../content/stays'
import { formatMoney, fromPrice } from '../lib/booking'

const reasons = [
  { icon: BadgePoundSterling, title: 'No platform fees', body: 'Book here and skip the service fees charged by booking sites. Same apartment, better price.' },
  { icon: ShieldCheck, title: 'Secure payment', body: 'Pay in full or with a deposit, by card, Apple Pay or Google Pay, through Stripe.' },
  { icon: KeyRound, title: 'Self check-in', body: 'Arrive when it suits you. Your door code and arrival guide come before you travel.' },
  { icon: MessagesSquare, title: 'Talk to us directly', body: 'Questions before or during your stay go straight to the people who look after your apartment.' },
]

export default function Home() {
  const loft = findStay('the-loft')!
  const quarter = findStay('the-quarter')!

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="texture-arches-gold relative bg-navy pt-[76px] text-cream">
        <Container className="grid items-end gap-12 pt-12 pb-28 lg:grid-cols-[1.05fr_0.95fr] lg:pt-16 lg:pb-36">
          <div className="pb-4 lg:pb-16">
            <p className="eyebrow inline-flex items-center gap-2 text-gold">
              <MapPin className="h-3.5 w-3.5" /> {site.area} · {site.city}
            </p>
            <h1 className="mt-6 font-display text-[3.1rem] leading-[1.02] tracking-[-0.015em] sm:text-7xl lg:text-[5.4rem]">
              Stay in the heart of <em className="text-gold">Birmingham</em>
            </h1>
            <p className="mt-7 max-w-lg text-lg leading-relaxed text-cream/75 sm:text-xl">
              Stylish apartments with free parking, fast WiFi and self check-in, minutes from the city centre and Utilita Arena.
            </p>
            <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-cream/70">
              <span className="inline-flex items-center gap-1.5 font-semibold text-cream">
                <Star className="h-4 w-4 fill-gold text-gold" /> {overallRating.score.toFixed(2)}
              </span>
              from {overallRating.count} guest reviews on Airbnb
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[460px] lg:mr-0">
            <div className="arch relative aspect-[3/4] overflow-hidden ring-1 ring-gold/40 ring-offset-[10px] ring-offset-navy">
              <PhotoFrame photo={loft.cover} eager sizes="(min-width: 1024px) 460px, 90vw" />
            </div>
            <Link
              href={`/stays/${loft.slug}`}
              className="absolute -bottom-6 -left-4 flex items-center gap-4 rounded-2xl bg-cream py-3 pr-5 pl-3 text-ink shadow-2xl transition-transform duration-300 hover:-translate-y-1 sm:-left-10"
            >
              <span className="arch h-14 w-12 overflow-hidden">
                <PhotoFrame photo={{ ...loft.gallery[5], alt: '' }} sizes="48px" />
              </span>
              <span>
                <span className="block font-display text-xl leading-tight">{loft.name}</span>
                <span className="text-sm text-muted">from {formatMoney(fromPrice(loft))} / night</span>
              </span>
            </Link>
          </div>
        </Container>
      </section>

      {/* The search bar straddles the hero's lower edge */}
      <Container className="relative z-10 -mt-16 sm:-mt-11">
        <div className="mx-auto max-w-4xl">
          <SearchBar variant="hero" />
        </div>
      </Container>

      {/* ---------- Apartments ---------- */}
      <section className="pt-28 pb-24">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionIntro align="left" eyebrow="Our apartments" title="Four homes in the" accent="Jewellery Quarter" />
            <Reveal>
              <ButtonLink to="/stays" variant="outline">
                See dates and prices <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </Reveal>
          </div>
          <div className="mt-14 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
            {stays.map((s, i) => (
              <Reveal key={s.slug} delay={i * 0.08}>
                <StayCard stay={s} sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw" />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- Why book direct ---------- */}
      <section className="bg-paper py-24">
        <Container>
          <SectionIntro eyebrow="Why book direct" title="The same apartment," accent="for less" intro="Booking with us directly is simpler, and it saves you money." />
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((r, i) => (
              <Reveal key={r.title} delay={i * 0.08} className="arch-soft border border-line bg-cream px-7 pt-12 pb-8 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-navy text-gold">
                  <r.icon className="h-6 w-6" strokeWidth={1.6} />
                </span>
                <h3 className="mt-6 font-display text-2xl text-ink">{r.title}</h3>
                <p className="mt-3 leading-relaxed text-text">{r.body}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- Neighbourhood ---------- */}
      <section className="py-24">
        <Container className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <Reveal className="relative mx-auto w-full max-w-md">
            <div className="arch aspect-[4/5] overflow-hidden">
              <PhotoFrame photo={quarter.gallery.find((p) => p.src.includes('/19@'))!} sizes="(min-width: 1024px) 440px, 90vw" />
            </div>
            <div className="absolute -right-4 bottom-10 rounded-2xl bg-navy px-5 py-4 text-cream shadow-xl sm:-right-10">
              <p className="font-display text-3xl text-gold">5 min</p>
              <p className="text-sm text-cream/75">to Jewellery Quarter station</p>
            </div>
          </Reveal>
          <div>
            <SectionIntro
              align="left"
              eyebrow="The neighbourhood"
              title="Red brick, good coffee and"
              accent="everything close"
              intro="The Jewellery Quarter is one of Birmingham’s most characterful corners, with independent cafés, restaurants and workshops, and quick links to the city centre."
            />
            <Reveal>
              <ul className="mt-10 grid gap-x-8 sm:grid-cols-2">
                {nearby.map((n) => (
                  <li key={n.name} className="flex items-baseline justify-between gap-4 border-b border-line py-4">
                    <span className="font-semibold text-ink">{n.name}</span>
                    <span className="shrink-0 text-sm text-muted">{n.time}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- Ratings ---------- */}
      <section className="texture-arches-gold bg-navy py-24 text-cream">
        <Container className="grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <p className="eyebrow text-gold">Loved by guests</p>
            <p className="mt-6 flex items-end gap-4">
              <span className="font-display text-[6.5rem] leading-none text-cream">{overallRating.score.toFixed(1)}</span>
              <span className="mb-4 flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className="h-6 w-6 fill-gold text-gold" />
                ))}
              </span>
            </p>
            <p className="mt-4 max-w-sm text-lg text-cream/75">Average rating from {overallRating.count} guest reviews across our apartments on Airbnb.</p>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {stays.map((s, i) => (
              <Reveal key={s.slug} delay={i * 0.06}>
                <Link href={`/stays/${s.slug}`} className="group flex items-center gap-4 rounded-2xl border border-cream/10 bg-cream/[0.04] p-4 transition-colors hover:border-gold/50">
                  <span className="arch h-20 w-16 shrink-0 overflow-hidden">
                    <PhotoFrame photo={{ ...s.cover, alt: '' }} sizes="64px" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-2xl group-hover:text-gold">{s.name}</span>
                    {s.rating && (
                      <span className="mt-1 inline-flex items-center gap-1.5 text-sm text-cream/70">
                        <Star className="h-4 w-4 fill-gold text-gold" /> {s.rating.score.toFixed(2)} · {s.rating.count} reviews
                      </span>
                    )}
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- Questions ---------- */}
      <section className="pt-24">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <SectionIntro align="left" eyebrow="Good to know" title="Questions," accent="answered" />
            <Reveal className="mt-8">
              <ButtonLink to="/faqs" variant="outline">
                All FAQs <ArrowRight className="h-4 w-4" />
              </ButtonLink>
            </Reveal>
          </div>
          <Reveal>
            <div className="divide-y divide-line border-y border-line">
              {faqs[0].items.slice(0, 3).concat(faqs[1].items.slice(1, 3)).map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex list-none items-center justify-between gap-6 font-display text-xl text-ink sm:text-2xl [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-gold-deep transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl leading-relaxed text-text">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
