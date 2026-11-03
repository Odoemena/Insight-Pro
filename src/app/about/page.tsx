import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { PageHero } from '../../components/shared/PageHero'
import { ButtonLink } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'
import { PhotoFrame } from '../../components/ui/PhotoFrame'
import { Reveal } from '../../components/ui/Reveal'
import { about } from '../../content/pages'
import { findStay } from '../../content/stays'

export const metadata: Metadata = {
  title: 'About us',
  description: 'InsightPro looks after stylish serviced apartments in Birmingham’s Jewellery Quarter, cleaned to a hotel standard and easy to book direct.',
}

export default function AboutPage() {
  const terracotta = findStay('the-terracotta')!
  const residence = findStay('the-residence')!
  return (
    <>
      <PageHero eyebrow="About InsightPro" title="Apartments we would" accent="stay in ourselves" intro={about.intro} />
      <Container className="grid items-center gap-14 pt-16 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative mx-auto grid w-full max-w-lg grid-cols-2 gap-4">
          <div className="arch aspect-[3/4] overflow-hidden">
            <PhotoFrame photo={terracotta.cover} sizes="(min-width: 1024px) 260px, 45vw" />
          </div>
          <div className="arch mt-16 aspect-[3/4] overflow-hidden">
            <PhotoFrame photo={residence.gallery[4]} sizes="(min-width: 1024px) 260px, 45vw" />
          </div>
        </Reveal>
        <Reveal className="space-y-5 text-lg leading-relaxed text-text">
          {about.story.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
          <ButtonLink to="/stays" className="mt-4">
            See our apartments <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </Reveal>
      </Container>

      <Container className="pt-24">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {about.values.map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08} className="arch-soft border border-line bg-paper px-7 pt-12 pb-8">
              <span className="font-display text-4xl text-gold">0{i + 1}</span>
              <h2 className="mt-4 font-display text-2xl text-ink">{v.title}</h2>
              <p className="mt-3 leading-relaxed text-text">{v.body}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </>
  )
}
