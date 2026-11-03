import type { ReactNode } from 'react'
import { Container } from '../ui/Container'
import { SectionIntro } from '../ui/SectionIntro'

type Props = { eyebrow: string; title: string; accent?: string; intro?: string; children?: ReactNode }

/** Opening block for inner pages, set over a faint line drawing of arched doorways */
export function PageHero({ eyebrow, title, accent, intro, children }: Props) {
  return (
    <section className="backdrop-arches pt-16 pb-6 sm:pt-24">
      <Container>
        <SectionIntro as="h1" eyebrow={eyebrow} title={title} accent={accent} intro={intro} />
        {children}
      </Container>
    </section>
  )
}
