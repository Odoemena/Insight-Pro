import type { ReactNode } from 'react'
import { Container } from '../ui/Container'

/** Plain title band for information pages */
export function PageHeader({ title, intro, children }: { title: string; intro?: string; children?: ReactNode }) {
  return (
    <div className="border-b border-line bg-surface">
      <Container className="py-10 sm:py-14">
        <h1 className="max-w-3xl text-3xl font-extrabold sm:text-5xl">{title}</h1>
        {intro && <p className="mt-3 max-w-2xl text-lg text-text">{intro}</p>}
        {children}
      </Container>
    </div>
  )
}
