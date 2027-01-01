import type { Metadata } from 'next'
import { MessageCircleQuestion } from 'lucide-react'
import { PageHeader } from '../../../components/shared/PageHeader'
import { ButtonLink } from '../../../components/ui/Button'
import { Container } from '../../../components/ui/Container'
import { faqs } from '../../../content/pages'

export const metadata: Metadata = {
  title: 'FAQs',
  description: 'Answers to common questions about booking, paying, check-in, parking and cancellations at InsightPro apartments in Birmingham.',
}

export default function FaqsPage() {
  // Lets search engines show these answers directly in results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.flatMap((g) => g.items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHeader title="Frequently asked questions" intro="Everything you need to know about booking direct and staying with us." />
      <Container className="grid gap-10 pt-10 lg:grid-cols-[220px_1fr]">
        <nav aria-label="Topics" className="hidden lg:block">
          <ul className="sticky top-[92px] space-y-1">
            {faqs.map((g) => (
              <li key={g.group}>
                <a href={`#${g.group.toLowerCase().replace(/\s+/g, '-')}`} className="block rounded-lg px-3 py-2 text-sm font-bold text-ink hover:bg-surface">
                  {g.group}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-3xl space-y-10">
          {faqs.map((group) => (
            <section key={group.group} id={group.group.toLowerCase().replace(/\s+/g, '-')} className="scroll-mt-24">
              <h2 className="text-xl font-extrabold">{group.group}</h2>
              <div className="mt-4 divide-y divide-line rounded-2xl border border-line">
                {group.items.map((f) => (
                  <details key={f.q} className="group px-5">
                    <summary className="flex list-none items-center justify-between gap-6 py-4 font-bold text-ink [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <span className="text-xl text-muted transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="pb-4 leading-relaxed text-text">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink p-6 text-white">
            <p className="inline-flex items-center gap-3 font-bold">
              <MessageCircleQuestion className="h-6 w-6 text-amber" /> Still have a question? We’re happy to help.
            </p>
            <ButtonLink to="/contact" variant="amber">
              Contact us
            </ButtonLink>
          </div>
        </div>
      </Container>
    </>
  )
}
