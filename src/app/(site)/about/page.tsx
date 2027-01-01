import type { Metadata } from 'next'
import { ArrowRight, Headset, KeyRound, ReceiptPoundSterling, Sparkles } from 'lucide-react'
import { HostCard } from '../../../components/shared/HostCard'
import { PageHeader } from '../../../components/shared/PageHeader'
import { ButtonLink } from '../../../components/ui/Button'
import { Container } from '../../../components/ui/Container'
import { PhotoFrame } from '../../../components/ui/PhotoFrame'
import { about } from '../../../content/pages'
import { getSettings, getStays } from '../../../server/public'

export const metadata: Metadata = {
  title: 'About us',
  description: 'InsightPro looks after serviced apartments in Birmingham’s Jewellery Quarter, cleaned to a hotel standard and easy to book direct.',
}

const icons = [Sparkles, KeyRound, Headset, ReceiptPoundSterling]

export default async function AboutPage() {
  const [stays, settings] = await Promise.all([getStays(), getSettings()])
  const terracotta = stays.find((s) => s.slug === 'the-terracotta') ?? stays[0]
  const residence = stays.find((s) => s.slug === 'the-residence') ?? stays[1] ?? stays[0]
  return (
    <>
      <PageHeader title="About InsightPro" intro={about.intro} />
      <Container className="grid items-center gap-10 pt-12 lg:grid-cols-2 lg:gap-16">
        <div className="grid grid-cols-2 gap-3">
          <div className="aspect-[4/5] overflow-hidden rounded-2xl">
            <PhotoFrame photo={terracotta.cover} sizes="(min-width: 1024px) 300px, 45vw" />
          </div>
          <div className="mt-10 aspect-[4/5] overflow-hidden rounded-2xl">
            <PhotoFrame photo={residence.gallery[4] ?? residence.cover} sizes="(min-width: 1024px) 300px, 45vw" />
          </div>
        </div>
        <div className="space-y-4 text-lg leading-relaxed text-text">
          {about.story.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
          <ButtonLink to="/stays" variant="book" className="mt-2">
            See our apartments <ArrowRight className="h-4 w-4" />
          </ButtonLink>
        </div>
      </Container>
      <Container className="pt-16">
        <h2 className="text-2xl font-extrabold">What you can expect</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {about.values.map((v, i) => {
            const Icon = icons[i % icons.length]
            return (
              <div key={v.title} className="rounded-2xl border border-line p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-brass-light">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-bold">{v.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-text">{v.body}</p>
              </div>
            )
          })}
        </div>
      </Container>
      {settings.host?.name && (
        <Container className="pt-16">
          <h2 className="text-2xl font-extrabold">Meet your host</h2>
          <HostCard settings={settings} className="mt-6" />
        </Container>
      )}
    </>
  )
}
