import type { ReactNode } from 'react'
import { site } from '../../content/site'
import { Container } from '../ui/Container'

/** Deep-navy title band for information pages, with a small gold label above the title */
export function PageHeader({ title, intro, eyebrow, children }: { title: string; intro?: string; eyebrow?: string; children?: ReactNode }) {
  return (
    <div className="relative overflow-hidden bg-navy-deep text-white">
      {/* A faint gold arch, echoing the logo */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-24 h-[30rem] w-[30rem] rounded-full border border-brass-light/15 sm:-right-10"
      />
      <span aria-hidden="true" className="pointer-events-none absolute -top-24 right-12 h-[22rem] w-[22rem] rounded-full border border-brass-light/10" />
      <Container className="relative py-16 sm:py-24">
        <p className="eyebrow flex items-center gap-3 text-brass-light">
          <span aria-hidden="true" className="h-px w-10 bg-current" />
          {eyebrow ?? `${site.name} · ${site.area}`}
        </p>
        <h1 className="mt-5 max-w-4xl text-5xl leading-[1.02] !text-white sm:text-7xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/70">{intro}</p>}
        {children}
      </Container>
    </div>
  )
}
