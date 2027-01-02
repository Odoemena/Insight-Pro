import Link from 'next/link'
import { ArrowDown, ArrowRight, ArrowUpRight, Star } from 'lucide-react'
import { SearchBar } from '../../components/booking/SearchBar'
import { LazyStayMap } from '../../components/stays/LazyStayMap'
import { Container } from '../../components/ui/Container'
import { PhotoFrame } from '../../components/ui/PhotoFrame'
import { Reveal } from '../../components/ui/Reveal'
import { faqs } from '../../content/pages'
import { nearby, site } from '../../content/site'
import { availabilityNote, cleaningNote, formatMoney, fromPrice } from '../../lib/booking'
import type { Stay } from '../../types'
import { featuredReviews, getSettings, getStays, overallRating } from '../../server/public'

// Hero photo: Unsplash (photographer Deborah Cortelazzi), free to use under the Unsplash License
const heroPhoto = {
  src: '/hero/living@1920.webp',
  srcSet: [828, 1280, 1920, 2560].map((w) => `/hero/living@${w}.webp ${w}w`).join(', '),
  width: 2600,
  height: 1734,
  alt: 'Bright open-plan apartment with a kitchen, dining table and red armchair',
}

/** The magazine layout of the apartments: wide, narrow, narrow, wide */
const tileLayout = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-5', 'lg:col-span-7']

/** Small uppercase label with the gold logo mark, above each section's heading */
function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`eyebrow flex items-center gap-2.5 ${light ? 'text-brass-light' : 'text-brass'}`}>
      <img src="/brand/mark-gold.webp" alt="" aria-hidden="true" width={16} height={16} className="h-4 w-4 shrink-0" />
      {children}
    </p>
  )
}

export default async function Home() {
  const [stays, settings] = await Promise.all([getStays(), getSettings()])
  const freeDays = settings.policy.freeCancellationDays
  const rating = overallRating(stays)
  const [quote] = featuredReviews(stays, 1)
  const fromAll = stays.length ? Math.min(...stays.map(fromPrice)) : 0
  const maxGuests = stays.length ? Math.max(...stays.map((s) => s.guests)) : 6
  const band = stays.find((s) => s.slug === 'the-terracotta') ?? stays[0]
  const station = nearby.find((n) => /station/i.test(n.name) && /walk/.test(n.time))
  const questions = faqs[0].items.slice(0, 3).concat(faqs[1].items.slice(1, 3))

  const promises = [
    { title: 'No booking fees', body: 'Booking sites add a service fee at checkout. Book with us and you pay for the apartment, nothing more.' },
    { title: `Free cancellation up to ${freeDays} days`, body: `Plans change. Cancel at least ${freeDays} days before check-in and every penny comes back to your card.` },
    { title: 'Arrive whenever suits you', body: `Self check-in from ${site.checkInFrom}. Your door code, Wi-Fi and parking details arrive by email before you travel.` },
    { title: 'Real people, not a call centre', body: 'Questions before or during your stay go straight to the team who look after your apartment.' },
  ]

  const stats = [
    rating && { value: rating.score.toFixed(1), label: 'Average guest rating', note: `${rating.count} reviews` },
    { value: '£0', label: 'Booking fees', note: 'When you book direct' },
    { value: `${freeDays} days`, label: 'Free cancellation', note: 'Before check-in' },
    station && { value: station.time.replace(/ walk$/, ''), label: 'Walk to the station', note: station.name },
  ].filter((s) => !!s)

  return (
    <>
      {/* ---------- Hero: the photo fills the screen and the menu bar floats over it ---------- */}
      {/* Only the photo layer clips, so the date picker can open past the bottom of the hero */}
      <section className="relative z-10 -mt-[77px] flex min-h-[100svh] flex-col bg-navy-deep text-white">
        <div className="absolute inset-0 overflow-hidden">
          <PhotoFrame photo={heroPhoto} eager sizes="100vw" className="animate-hero-zoom object-[50%_55%]" />
          <div className="absolute inset-0 bg-gradient-to-r from-navy-deep/90 via-navy-deep/55 to-navy-deep/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-transparent to-navy-deep/40" />
        </div>

        <Container className="relative flex flex-1 flex-col justify-end pt-36 pb-8 sm:pb-10">
          <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
            <div>
              <div className="animate-rise">
                <Eyebrow light>
                  {site.area} · {site.city}
                </Eyebrow>
              </div>
              <h1 className="mt-6 animate-rise text-[3.1rem] leading-[0.98] !text-white [animation-delay:120ms] sm:text-7xl lg:text-[5.6rem] xl:text-[6rem]">
                The Jewellery Quarter,
                <span className="block text-brass-light italic">at your own pace.</span>
              </h1>
              <p className="mt-6 max-w-xl animate-rise text-lg leading-relaxed text-white/85 [animation-delay:240ms] sm:text-xl">
                {stays.length > 1 ? `${stays.length} serviced apartments` : 'Serviced apartments'} minutes from Birmingham city centre. Free parking, self
                check-in and no booking fees when you book direct.
              </p>
            </div>

            {rating && (
              <div className="hidden animate-rise justify-self-end rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md [animation-delay:360ms] lg:block">
                <p className="flex items-baseline gap-2">
                  <span className="font-display text-5xl">{rating.score.toFixed(1)}</span>
                  <span className="flex gap-0.5 text-brass-light" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} className={`h-4 w-4 ${i < Math.round(rating.score) ? 'fill-current' : ''}`} />
                    ))}
                  </span>
                </p>
                <p className="mt-1 text-sm text-white/75">from {rating.count} guest reviews</p>
                <p className="mt-4 border-t border-white/15 pt-4 text-sm text-white/75">
                  From <b className="font-semibold text-white">{formatMoney(fromAll)}</b> a night
                </p>
              </div>
            )}
          </div>

          <div className="relative z-20 mt-10 animate-rise [animation-delay:480ms]">
            <SearchBar size="hero" />
          </div>

          <a href="#apartments" className="mx-auto mt-8 hidden flex-col items-center gap-2 text-xs tracking-[0.25em] text-white/60 uppercase transition-colors hover:text-white sm:flex">
            Discover
            <ArrowDown className="h-4 w-4 animate-bounce" />
          </a>
        </Container>
      </section>

      {/* ---------- The promises, running past ---------- */}
      <div className="overflow-hidden border-b border-white/10 bg-navy-deep py-5 text-brass-light" aria-label="Why book direct">
        <div className="flex w-max animate-marquee gap-12 pr-12 font-display text-xl italic whitespace-nowrap hover:[animation-play-state:paused]">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex gap-12" aria-hidden={copy === 1 || undefined}>
              {['No booking fees', 'Free parking', `Self check-in from ${site.checkInFrom}`, `Free cancellation up to ${freeDays} days`, 'Secure payment by Stripe'].map(
                (t) => (
                  <span key={t} className="flex items-center gap-12">
                    {t} <span className="text-sm not-italic">✦</span>
                  </span>
                ),
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ---------- The apartments ---------- */}
      <section id="apartments" className="scroll-mt-20 pt-24 sm:pt-32">
        <Container>
          <Reveal className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <Eyebrow>Where you’ll stay</Eyebrow>
              <h2 className="mt-5 text-5xl leading-[1.02] sm:text-6xl lg:text-7xl">
                {stays.length > 1 ? `${numberWord(stays.length)} apartments.` : 'Your apartment.'}
                <span className="block text-brass italic">One address worth keeping.</span>
              </h2>
            </div>
            <div className="lg:pb-3">
              <p className="text-lg leading-relaxed text-text">
                Entire apartments for up to {maxGuests} guests, each with its own kitchen and living space, all within a short walk of each other and of
                the city centre.
              </p>
              <Link href="/stays" className="group mt-5 inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-semibold tracking-[0.14em] text-ink uppercase">
                Compare them on a map <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-14 grid gap-5 lg:grid-cols-12 lg:gap-6">
            {stays.map((s, i) => (
              <Reveal key={s.slug} delay={(i % 2) * 0.12} className={tileLayout[i % 4]}>
                <ApartmentTile stay={s} eager={i < 2} />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- Booking with us ---------- */}
      <section className="mt-28 bg-navy-deep py-24 text-white sm:mt-36 sm:py-32">
        <Container>
          <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <Eyebrow light>Booking with us</Eyebrow>
              <h2 className="mt-5 text-5xl leading-[1.02] !text-white sm:text-6xl">
                Looked after like a hotel.
                <span className="block text-brass-light italic">Lived in like a home.</span>
              </h2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-white/70">
                Fresh linen, a spotless apartment and someone to ask, in a place that is entirely yours, without the booking-site fees.
              </p>
            </Reveal>
            <ol className="divide-y divide-white/10 border-y border-white/10">
              {promises.map((p, i) => (
                <li key={p.title}>
                  <Reveal delay={i * 0.08} className="grid grid-cols-[3.5rem_1fr] gap-4 py-7">
                    <span className="font-display text-2xl text-brass-light italic">0{i + 1}</span>
                    <div>
                      <h3 className="text-2xl !text-white">{p.title}</h3>
                      <p className="mt-2 leading-relaxed text-white/65">{p.body}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-20 grid grid-cols-2 gap-y-10 border-t border-white/10 pt-12 lg:grid-cols-4">
            {stats.map((s, i) => (
              <Reveal key={s.label} delay={i * 0.08} className={`px-1 lg:px-8 ${i > 0 ? 'lg:border-l lg:border-white/10' : 'lg:pl-0'}`}>
                <p className="font-display text-5xl text-brass-light sm:text-6xl">{s.value}</p>
                <p className="mt-3 text-sm font-semibold text-white">{s.label}</p>
                <p className="text-sm text-white/55">{s.note}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- The neighbourhood ---------- */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <Reveal>
              <Eyebrow>Around the corner</Eyebrow>
              <h2 className="mt-5 text-5xl leading-[1.02] sm:text-6xl">
                Red brick, good coffee,
                <span className="block text-brass italic">and the city on foot.</span>
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-text">
                Birmingham’s Jewellery Quarter is full of independent cafés, restaurants and workshops, with the arena, the shops and New Street a short walk
                away.
              </p>
              <ul className="mt-8 border-t border-line">
                {nearby.map((n) => (
                  <li key={n.name} className="flex items-baseline gap-4 border-b border-line py-3.5">
                    <span className="font-display text-lg text-ink">{n.name}</span>
                    <span aria-hidden="true" className="flex-1 border-b border-dotted border-line-strong" />
                    <span className="text-sm font-medium whitespace-nowrap text-muted">{n.time}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.1} className="relative">
              <div className="h-[420px] overflow-hidden rounded-2xl border border-line sm:h-[560px]">
                <LazyStayMap stays={stays} />
              </div>
              <p className="absolute -bottom-5 left-6 rounded-full bg-coral px-5 py-2.5 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-lg">
                {site.area}, {site.city}
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- Guests' words ---------- */}
      {(quote || rating) && (
        <section className="pt-28 sm:pt-36">
          <Container>
            <Reveal className="mx-auto max-w-4xl text-center">
              <p className="flex justify-center gap-1 text-gold" aria-label={`${(quote?.rating ?? rating!.score).toFixed(1)} out of 5`}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <Star key={i} className={`h-5 w-5 ${i < Math.round(quote?.rating ?? rating!.score) ? 'fill-current' : ''}`} />
                ))}
              </p>
              {quote ? (
                <figure className="mt-8">
                  <blockquote className="font-display text-3xl leading-snug text-ink italic sm:text-5xl sm:leading-tight">“{quote.title || quote.body}”</blockquote>
                  <figcaption className="eyebrow mt-8 text-muted">
                    {quote.name} · stayed at {quote.stayName}
                  </figcaption>
                </figure>
              ) : (
                <>
                  <p className="mt-6 font-display text-[6rem] leading-none text-ink sm:text-[7.5rem]">{rating!.score.toFixed(1)}</p>
                  <p className="mx-auto mt-4 max-w-md text-lg text-text">
                    Average guest rating from {rating!.count} reviews of our apartments on Airbnb. Written reviews from our own guests will appear here.
                  </p>
                </>
              )}
              <div className="mt-12 flex flex-wrap justify-center gap-x-10 gap-y-4">
                {stays
                  .filter((s) => s.rating)
                  .map((s) => (
                    <Link key={s.slug} href={`/stays/${s.slug}`} className="group text-center">
                      <span className="block font-display text-xl text-ink group-hover:text-brass">{s.name}</span>
                      <span className="text-sm text-muted">
                        {s.rating!.score.toFixed(1)} ★ · {s.rating!.count} reviews
                      </span>
                    </Link>
                  ))}
              </div>
            </Reveal>
          </Container>
        </section>
      )}

      {/* ---------- Questions ---------- */}
      <section className="pt-28 sm:pt-36">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <Eyebrow>Your questions</Eyebrow>
              <h2 className="mt-5 text-5xl leading-[1.02] sm:text-6xl">
                Asked and
                <span className="text-brass italic"> answered.</span>
              </h2>
              <p className="mt-5 max-w-sm text-lg text-text">The things guests most often ask us about paying, arriving and parking.</p>
              <Link href="/faqs" className="group mt-6 inline-flex items-center gap-2 border-b border-ink pb-1 text-sm font-semibold tracking-[0.14em] text-ink uppercase">
                See every question <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </Reveal>
            <Reveal delay={0.1} className="border-t border-line-strong">
              {questions.map((f) => (
                <details key={f.q} className="group border-b border-line-strong">
                  <summary className="flex list-none items-center justify-between gap-6 py-6 font-display text-xl text-ink sm:text-2xl [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="relative h-4 w-4 shrink-0 text-brass" aria-hidden="true">
                      <span className="absolute inset-x-0 top-1/2 h-px bg-current" />
                      <span className="absolute inset-y-0 left-1/2 w-px bg-current transition-transform duration-300 group-open:scale-y-0" />
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-6 leading-relaxed text-text">{f.a}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- Last call ---------- */}
      {band && (
        <section className="relative mt-28 mb-[-6rem] overflow-hidden sm:mt-36">
          <div className="absolute inset-0">
            <PhotoFrame photo={{ ...band.cover, alt: '' }} sizes="100vw" />
            <div className="absolute inset-0 bg-navy-deep/75" />
          </div>
          <Container className="relative py-28 text-center text-white sm:py-36">
            <Reveal>
              <p className="eyebrow text-brass-light">Book direct</p>
              <h2 className="mx-auto mt-6 max-w-3xl text-5xl leading-[1.02] !text-white sm:text-7xl">
                Your dates are
                <span className="text-brass-light italic"> waiting.</span>
              </h2>
              <p className="mx-auto mt-6 max-w-lg text-lg text-white/75">See live availability and the full price, cleaning included, before you pay a penny.</p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <Link
                  href="/stays"
                  className="inline-flex h-14 items-center gap-2 rounded-full bg-white px-8 text-sm font-semibold tracking-[0.16em] text-ink uppercase transition-colors hover:bg-brass-light"
                >
                  Check availability <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex h-14 items-center rounded-full border border-white/50 px-8 text-sm font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-white/10"
                >
                  Ask us anything
                </Link>
              </div>
            </Reveal>
          </Container>
        </section>
      )}
    </>
  )
}

/** One apartment as a large photo with its details laid over the bottom */
function ApartmentTile({ stay, eager }: { stay: Stay; eager?: boolean }) {
  const note = availabilityNote(stay)
  return (
    <Link href={`/stays/${stay.slug}`} className="group relative block h-[460px] overflow-hidden rounded-2xl bg-navy-deep sm:h-[540px]">
      <PhotoFrame
        photo={stay.cover}
        eager={eager}
        sizes="(min-width: 1024px) 58vw, 100vw"
        className="transition-transform duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-[1.06]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/95 via-navy-deep/30 to-transparent" />

      <div className="absolute top-5 right-5 left-5 flex flex-wrap justify-between gap-2">
        {stay.amenities.includes('parking') ? (
          <span className="rounded-full bg-navy-deep/60 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-white backdrop-blur-md">Free parking</span>
        ) : (
          <span />
        )}
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-ink">
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${note.free ? 'bg-ok' : 'bg-muted'}`} />
          {note.label}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-6 text-white sm:p-8">
        <p className="eyebrow text-brass-light">
          {stay.bedrooms} {stay.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · sleeps {stay.guests}
          {stay.rating && ` · ${stay.rating.score.toFixed(1)} ★`}
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="text-4xl !text-white sm:text-5xl">{stay.name}</h3>
            <p className="mt-2 max-w-sm text-white/75">{stay.tagline}</p>
          </div>
          <div className="sm:text-right">
            <p className="text-sm text-white/70">
              from <span className="font-display text-3xl text-white">{formatMoney(fromPrice(stay))}</span> / night
            </p>
            <p className="text-xs text-white/55">{cleaningNote(stay)}</p>
          </div>
        </div>
        <span className="mt-5 inline-flex items-center gap-2 border-b border-white/40 pb-1 text-xs font-semibold tracking-[0.18em] uppercase transition-colors group-hover:border-brass-light group-hover:text-brass-light">
          View the apartment <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  )
}

const numberWord = (n: number) => ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] ?? String(n)
