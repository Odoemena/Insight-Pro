import Link from 'next/link'
import { ArrowRight, ArrowUpRight, CalendarCheck, KeyRound, MapPin, Star } from 'lucide-react'
import { SearchBar } from '../../components/booking/SearchBar'
import { ApartmentIndex, type IndexRow } from '../../components/home/ApartmentIndex'
import { PhotoDeck, type DeckCard } from '../../components/home/PhotoDeck'
import { PriceItOut, type PriceOption } from '../../components/home/PriceItOut'
import { RotatingWord } from '../../components/home/RotatingWord'
import { ScrollGallery, type GalleryShot } from '../../components/home/ScrollGallery'
import { LazyStayMap } from '../../components/stays/LazyStayMap'
import { Container } from '../../components/ui/Container'
import { OnScreen } from '../../components/ui/OnScreen'
import { Reveal } from '../../components/ui/Reveal'
import { faqs } from '../../content/pages'
import { nearby, site } from '../../content/site'
import { availabilityNote, cleaningNote, formatMoney, fromPrice } from '../../lib/booking'
import type { Stay } from '../../types'
import { featuredReviews, getSettings, getStays, overallRating } from '../../server/public'

/** Small monospace label with an amber square, above each section's heading */
function Tag({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`tag flex items-center gap-2.5 ${light ? 'text-white/60' : 'text-muted'}`}>
      <span aria-hidden="true" className="h-2 w-2 bg-amber" />
      {children}
    </p>
  )
}

const bedrooms = (s: Stay) => `${s.bedrooms} ${s.bedrooms === 1 ? 'bedroom' : 'bedrooms'} · sleeps ${s.guests}`
const numberWord = (n: number) => ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] ?? String(n)

export default async function Home() {
  const [stays, settings] = await Promise.all([getStays(), getSettings()])
  const freeDays = settings.policy.freeCancellationDays
  const rating = overallRating(stays)
  const [quote] = featuredReviews(stays, 1)
  const notes = new Map(stays.map((s) => [s.slug, availabilityNote(s)]))
  const freeTonight = stays.filter((s) => notes.get(s.slug)?.label === 'Available tonight').length
  const fromAll = stays.length ? Math.min(...stays.map(fromPrice)) : 0
  const questions = faqs[0].items.slice(0, 3).concat(faqs[1].items.slice(0, 3))
  const rated = stays.filter((s) => s.rating)

  const deck: DeckCard[] = stays.map((s) => ({
    slug: s.slug,
    name: s.name,
    price: `${formatMoney(fromPrice(s))}/night`,
    detail: bedrooms(s),
    note: notes.get(s.slug)!,
    photo: s.cover,
  }))
  const rows: IndexRow[] = stays.map((s) => ({
    slug: s.slug,
    name: s.name,
    tagline: s.tagline,
    detail: bedrooms(s),
    price: formatMoney(fromPrice(s)),
    cleaning: cleaningNote(s),
    rating: s.rating ? s.rating.score.toFixed(1) : undefined,
    note: notes.get(s.slug)!,
    photo: s.cover,
  }))
  // A few photos from each apartment, taking turns, for the sliding strip
  const shots: GalleryShot[] = [1, 2, 3].flatMap((n) => stays.filter((s) => s.gallery[n]).map((s) => ({ photo: s.gallery[n], caption: s.name })))
  const prices: PriceOption[] = stays.map((s) => ({
    slug: s.slug,
    name: s.name,
    nightly: fromPrice(s),
    cleaning: s.pricing.cleaningFee,
    minNights: s.pricing.minNights,
    guests: s.guests,
  }))

  return (
    <>
      {/* ---------- Night hero: headline, search and the photo deck ---------- */}
      <section className="relative z-10 -mt-[76px] overflow-x-clip bg-night text-white">
        {/* Soft amber glows and a dot grid (clipped here, so the calendar can still open past the hero) */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-64 -left-64 h-[52rem] w-[52rem] bg-[radial-gradient(closest-side,rgb(255_178_30/0.2),transparent)]" />
          <div className="absolute right-[-17rem] bottom-[-19rem] h-[44rem] w-[44rem] bg-[radial-gradient(closest-side,rgb(255_178_30/0.1),transparent)]" />
          <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:28px_28px]" />
        </div>

        <Container className="relative grid min-h-[100svh] items-center gap-14 pt-32 pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:pt-36">
          <div className="min-w-0">
            <p className="tag inline-flex animate-rise items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-white/80">
              <span aria-hidden="true" className="h-2 w-2 animate-glow rounded-full bg-green-500" />
              {freeTonight > 0 ? `${freeTonight} of ${stays.length} apartments free tonight` : `${site.area}, ${site.city}`}
            </p>
            <h1 className="mt-7 animate-rise text-[10vw] leading-[0.9] font-extrabold text-white uppercase [animation-delay:100ms] lg:text-[3.8rem] xl:text-[4.8rem]">
              Stay
              <br />
              <RotatingWord words={['central.', 'stylish.', 'a while.', 'direct.']} className="text-amber" />
            </h1>
            <p className="mt-7 max-w-lg animate-rise text-lg leading-relaxed text-white/70 [animation-delay:200ms]">
              {stays.length > 1 ? `${numberWord(stays.length)} serviced apartments` : 'Serviced apartments'} in Birmingham’s {site.area}. Free parking, self
              check-in and not a penny in booking fees.
            </p>
            <div className="relative z-20 mt-9 animate-rise [animation-delay:300ms]">
              <SearchBar size="hero" />
            </div>
            <ul className="mt-7 flex animate-rise flex-wrap gap-x-7 gap-y-2 text-sm text-white/60 [animation-delay:400ms]">
              {rating && (
                <li className="inline-flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-amber text-amber" /> <b className="text-white">{rating.score.toFixed(1)}</b> from {rating.count} reviews
                </li>
              )}
              <li>
                From <b className="text-white">{formatMoney(fromAll)}</b> a night
              </li>
              <li>
                <b className="text-white">£0</b> booking fees
              </li>
            </ul>
          </div>
          <div className="animate-rise pt-6 [animation-delay:250ms] lg:pt-0">
            <PhotoDeck cards={deck} />
          </div>
        </Container>
      </section>

      {/* ---------- Giant words running past ---------- */}
      <div className="overflow-hidden border-y border-white/10 bg-night py-5 text-white" aria-hidden="true">
        <OnScreen className="flex w-max font-display text-4xl font-extrabold whitespace-nowrap uppercase sm:text-6xl" activeClassName="animate-marquee">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center">
              {[site.area, 'Free parking', 'Self check-in', 'No booking fees'].map((t, i) => (
                <span key={t} className="flex items-center">
                  <span className={i % 2 ? 'text-outline' : ''}>{t}</span>
                  <span className="mx-8 text-amber">✺</span>
                </span>
              ))}
            </div>
          ))}
        </OnScreen>
      </div>

      {/* ---------- The apartments, as a big list ---------- */}
      <section className="bg-night pt-24 pb-28 text-white sm:pt-32">
        <Container>
          <Reveal className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <Tag light>The apartments</Tag>
              <h2 className="mt-5 text-[7vw] leading-[0.95] font-extrabold text-white uppercase sm:text-4xl lg:text-[3.5rem]">
                {stays.length > 1 ? `${numberWord(stays.length)} addresses.` : 'One address.'}
                <br />
                <span className="text-amber">Pick yours.</span>
              </h2>
            </div>
            <Link
              href="/stays"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 px-6 text-sm font-semibold transition-colors hover:border-amber hover:bg-amber hover:text-ink"
            >
              <MapPin className="h-4 w-4" /> See them on the map
            </Link>
          </Reveal>
          <div className="mt-14">
            <ApartmentIndex rows={rows} />
          </div>
        </Container>
      </section>

      {/* ---------- A look inside: the strip slides as you scroll ---------- */}
      {shots.length > 2 && (
        <div className="bg-bone">
          <ScrollGallery
            shots={shots}
            heading={
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <Tag>Take a look inside</Tag>
                  <h2 className="mt-5 text-[7vw] leading-[0.95] font-extrabold uppercase sm:text-4xl lg:text-[3.5rem]">
                    Real rooms.
                    <br />
                    <span className="text-outline">No filters.</span>
                  </h2>
                </div>
                <p className="max-w-sm text-text">Photos of our own apartments, so what you see here is what you find when you open the door.</p>
              </div>
            }
          />
        </div>
      )}

      {/* ---------- Why book with us: a bento of reasons and the price tool ---------- */}
      <section className="pt-28 sm:pt-36">
        <Container>
          <Reveal className="max-w-3xl">
            <Tag>Booking with us</Tag>
            <h2 className="mt-5 text-[7vw] leading-[0.95] font-extrabold uppercase sm:text-4xl lg:text-[3.5rem]">
              Skip the
              <br />
              middleman.
            </h2>
            <p className="mt-6 max-w-xl text-lg text-text">
              Book here and you deal with the people who look after your apartment, at the price they set, with nothing added at checkout.
            </p>
          </Reveal>

          <div className="mt-14 grid gap-4 md:grid-cols-6">
            <Reveal className="md:col-span-3 lg:col-span-2">
              <div className="flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-[32px] bg-night p-8 text-white transition-transform duration-500 motion-safe:hover:-rotate-1">
                <p className="tag text-white/50">Booking fees</p>
                <div>
                  <p className="font-display text-[5rem] leading-none font-extrabold text-amber">£0</p>
                  <p className="mt-3 text-white/70">Booking sites add a service fee at checkout. We never do.</p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08} className="md:col-span-3 lg:col-span-2">
              <div className="flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-[32px] bg-amber p-8 text-ink transition-transform duration-500 motion-safe:hover:rotate-1">
                <CalendarCheck className="h-9 w-9" />
                <div>
                  <p className="font-display text-5xl leading-none font-extrabold uppercase">{freeDays} days</p>
                  <p className="mt-3 font-medium">Free cancellation. Cancel at least {freeDays} days before check-in for a full refund.</p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.16} className="md:col-span-6 lg:col-span-2">
              <div className="flex h-full min-h-[240px] flex-col justify-between overflow-hidden rounded-[32px] bg-surface p-8 transition-transform duration-500 motion-safe:hover:-rotate-1">
                <KeyRound className="h-9 w-9 text-ink" />
                <div>
                  <p className="font-display text-3xl leading-[0.95] font-extrabold uppercase xl:text-4xl">Let yourself in</p>
                  <p className="mt-3 text-text">Self check-in from {site.checkInFrom}. Your door code arrives by email before you travel.</p>
                </div>
              </div>
            </Reveal>
            <Reveal className="md:col-span-6">
              <PriceItOut options={prices} />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- Around the corner ---------- */}
      <section className="pt-28 sm:pt-36">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <Reveal>
              <Tag>Around the corner</Tag>
              <h2 className="mt-5 text-[7vw] leading-[0.95] font-extrabold uppercase sm:text-4xl lg:text-[3.5rem]">
                The city,
                <br />
                <span className="text-amber">on foot.</span>
              </h2>
              <p className="mt-6 max-w-md text-lg text-text">
                Independent cafés and red-brick workshops outside the door, with the arena, the Bullring and New Street a walk away.
              </p>
              <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {nearby.map((n) => {
                  const [num, ...rest] = n.time.split(' ')
                  return (
                    <li key={n.name} className="rounded-[24px] bg-surface p-5 transition-colors duration-300 hover:bg-amber">
                      <p className="font-display text-4xl font-extrabold text-ink">{num}</p>
                      <p className="tag mt-1 text-muted">{rest.join(' ')}</p>
                      <p className="mt-3 text-sm leading-snug font-semibold text-ink">{n.name}</p>
                    </li>
                  )
                })}
              </ul>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="h-[380px] overflow-hidden rounded-[32px] sm:h-[480px]">
                <LazyStayMap stays={stays} />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* ---------- What guests say ---------- */}
      {rating && (
        <section className="mt-28 overflow-hidden bg-amber py-16 sm:mt-36 sm:py-20">
          <Container>
            <Reveal className="grid gap-10 lg:grid-cols-[auto_1fr] lg:items-center">
              <div>
                <p className="font-display text-[6rem] leading-none font-extrabold text-ink sm:text-[8rem]">{rating.score.toFixed(1)}</p>
                <p className="mt-2 flex gap-1" aria-label={`${rating.score.toFixed(1)} out of 5`}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className={`h-6 w-6 text-ink ${i < Math.round(rating.score) ? 'fill-ink' : ''}`} />
                  ))}
                </p>
              </div>
              <div className="lg:border-l lg:border-ink/20 lg:pl-12">
                {quote ? (
                  <figure>
                    <blockquote className="font-display text-2xl leading-tight font-bold text-ink sm:text-4xl">“{quote.title || quote.body}”</blockquote>
                    <figcaption className="tag mt-6 text-ink/70">
                      {quote.name} · {quote.stayName}
                    </figcaption>
                  </figure>
                ) : (
                  <>
                    <p className="font-display text-2xl leading-tight font-bold text-ink uppercase sm:text-4xl">Guests keep coming back.</p>
                    <p className="mt-4 max-w-lg text-ink/75">
                      {rating.score.toFixed(1)} out of 5 from {rating.count} reviews of our apartments on Airbnb.
                    </p>
                  </>
                )}
              </div>
            </Reveal>
          </Container>
          {rated.length > 0 && (
            <div aria-hidden="true">
              <OnScreen className="mt-16 flex w-max" activeClassName="animate-marquee-reverse">
                {[0, 1].map((copy) => (
                  <div key={copy} className="flex gap-4 pr-4">
                    {[...rated, ...rated, ...rated].map((s, i) => (
                      <span
                        key={`${s.slug}-${i}`}
                        className="inline-flex items-center gap-3 rounded-full bg-ink px-6 py-3 font-display text-lg font-bold whitespace-nowrap text-white uppercase"
                      >
                        {s.name} <span className="text-amber">★ {s.rating!.score.toFixed(1)}</span>
                      </span>
                    ))}
                  </div>
                ))}
              </OnScreen>
            </div>
          )}
        </section>
      )}

      {/* ---------- Questions ---------- */}
      <section className="pt-28 sm:pt-36">
        <Container>
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Tag>Quick answers</Tag>
              <h2 className="mt-5 text-[7vw] leading-[0.95] font-extrabold uppercase sm:text-4xl lg:text-[3.5rem]">
                Ask us
                <br />
                anything.
              </h2>
            </div>
            <Link href="/faqs" className="group inline-flex h-12 items-center gap-2 rounded-full bg-ink px-6 text-sm font-semibold text-white transition-colors hover:bg-ink-soft">
              Every question <ArrowUpRight className="h-4 w-4 text-amber transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Reveal>
          <div className="mt-12 grid items-start gap-3 md:grid-cols-2">
            {questions.map((f) => (
              <details key={f.q} className="group rounded-[24px] bg-surface px-6 transition-colors open:bg-night">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 font-display text-lg font-bold text-ink group-open:text-white [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-xl text-ink transition-transform duration-300 group-open:rotate-45 group-open:bg-amber">
                    +
                  </span>
                </summary>
                <p className="pb-6 leading-relaxed text-white/75">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------- The big finish, running into the footer ---------- */}
      <section className="mt-28 mb-[-6rem] overflow-hidden bg-night pt-24 pb-10 text-white sm:mt-36 sm:pt-32">
        <Container>
          <Reveal className="flex flex-wrap items-end justify-between gap-8">
            <div className="max-w-md">
              <Tag light>Ready when you are</Tag>
              <p className="mt-5 text-lg text-white/70">Live availability and the full price, cleaning included, before you pay anything.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/stays" className="group inline-flex h-14 items-center gap-2 rounded-full bg-amber px-7 font-bold text-ink transition-colors hover:bg-amber-hover">
                Find your dates <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/contact" className="inline-flex h-14 items-center rounded-full border border-white/25 px-7 font-bold transition-colors hover:bg-white/10">
                Talk to us
              </Link>
            </div>
          </Reveal>
        </Container>
        <Link href="/stays" className="group mt-14 block text-center font-display text-[7.6vw] leading-[0.85] font-extrabold whitespace-nowrap uppercase">
          <span className="text-outline transition-colors duration-500 group-hover:text-amber group-hover:[-webkit-text-fill-color:var(--color-amber)]">Book direct</span>
        </Link>
      </section>
    </>
  )
}
