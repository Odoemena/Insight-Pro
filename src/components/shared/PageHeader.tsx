import type { ReactNode } from 'react'
import { Container } from '../ui/Container'

/** Dark title band for information pages */
export function PageHeader({
  title,
  intro,
  eyebrow = 'InsightPro · Jewellery Quarter',
  children,
}: {
  title: string
  intro?: string
  eyebrow?: string
  children?: ReactNode
}) {
  return (
    <div className="relative overflow-hidden bg-night text-white">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div aria-hidden="true" className="absolute -top-32 right-[-8rem] h-[26rem] w-[26rem] rounded-full bg-amber/15 blur-[110px]" />
      <Container className="relative pt-14 pb-14 sm:pt-20 sm:pb-20">
        <p className="tag flex items-center gap-2.5 text-white/55">
          <span aria-hidden="true" className="h-2 w-2 bg-amber" />
          {eyebrow}
        </p>
        <h1 className="mt-5 max-w-4xl text-[8vw] leading-[0.95] font-extrabold text-white uppercase [overflow-wrap:anywhere] sm:text-4xl lg:text-5xl">{title}</h1>
        {intro && <p className="mt-5 max-w-2xl text-lg text-white/65">{intro}</p>}
        {children}
      </Container>
    </div>
  )
}
