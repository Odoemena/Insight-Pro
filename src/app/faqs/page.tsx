import type { Metadata } from 'next'
import { PageHero } from '../../components/shared/PageHero'
import { ButtonLink } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'
import { faqs } from '../../content/pages'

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
      <PageHero eyebrow="Good to know" title="Questions," accent="answered" intro="Everything you need to know about booking direct and staying with us." />
      <Container className="max-w-4xl pt-12">
        {faqs.map((group) => (
          <section key={group.group} className="mt-12 first:mt-0">
            <h2 className="eyebrow">{group.group}</h2>
            <div className="mt-4 divide-y divide-line border-y border-line">
              {group.items.map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex list-none items-center justify-between gap-6 font-display text-xl text-ink sm:text-2xl [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line text-gold-deep transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl leading-relaxed text-text">{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
        <div className="arch-soft mt-16 bg-navy px-8 pt-14 pb-10 text-center text-cream">
          <p className="font-display text-3xl">Still have a question?</p>
          <p className="mt-2 text-cream/75">We are happy to help before you book.</p>
          <ButtonLink to="/contact" variant="gold" className="mt-6">
            Get in touch
          </ButtonLink>
        </div>
      </Container>
    </>
  )
}
