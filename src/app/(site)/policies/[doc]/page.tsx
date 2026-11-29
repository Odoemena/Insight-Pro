import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Container } from '../../../../components/ui/Container'
import { policies } from '../../../../content/pages'
import { policyLinks } from '../../../../content/site'

type Props = { params: Promise<{ doc: string }> }

export function generateStaticParams() {
  return Object.keys(policies).map((doc) => ({ doc }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = policies[(await params).doc]
  return doc ? { title: doc.title, description: doc.intro } : {}
}

export default async function PolicyPage({ params }: Props) {
  const { doc: key } = await params
  const doc = policies[key]
  if (!doc) notFound()
  return (
    <Container className="grid gap-10 pt-10 lg:grid-cols-[220px_1fr] lg:gap-16">
      <nav aria-label="Policies" className="lg:pt-3">
        <ul className="flex flex-wrap gap-2 lg:sticky lg:top-[92px] lg:flex-col lg:gap-1">
          {policyLinks.map((l) => {
            const current = l.to.endsWith(`/${key}`)
            return (
              <li key={l.to}>
                <Link
                  href={l.to}
                  aria-current={current ? 'page' : undefined}
                  className={`block rounded-lg px-3 py-2 text-sm font-bold transition-colors ${current ? 'bg-ink text-white' : 'text-ink hover:bg-surface'}`}
                >
                  {l.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
      <article className="max-w-3xl">
        <p className="text-sm text-muted">Last updated {doc.updated}</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{doc.title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-text">{doc.intro}</p>
        {doc.sections.map((s) => (
          <section key={s.heading} className="mt-10">
            <h2 className="text-xl font-extrabold">{s.heading}</h2>
            <ul className="mt-4 space-y-3">
              {s.body.map((b) => (
                <li key={b} className="flex gap-3 leading-relaxed text-text">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-coral" />
                  {b}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    </Container>
  )
}
