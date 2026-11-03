import type { Metadata } from 'next'
import { StaysExplorer } from '../../components/stays/StaysExplorer'
import { Container } from '../../components/ui/Container'
import { SectionIntro } from '../../components/ui/SectionIntro'
import { stays } from '../../content/stays'
import { readSearch } from '../../lib/search'

export const metadata: Metadata = {
  title: 'Apartments in the Jewellery Quarter',
  description: 'Browse our serviced apartments in Birmingham’s Jewellery Quarter. Check live availability and book direct with no platform fees.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function StaysPage({ searchParams }: Props) {
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === 'string') params.set(k, v)

  return (
    <section className="backdrop-arches pt-16 pb-10 sm:pt-20">
      <Container>
        <SectionIntro as="h1" eyebrow="Book direct" title="Find your" accent="stay" intro="Choose your dates to see what is free and the full price, with nothing added at checkout." />
        <div className="mt-12">
          <StaysExplorer stays={stays} initial={readSearch(params)} />
        </div>
      </Container>
    </section>
  )
}
