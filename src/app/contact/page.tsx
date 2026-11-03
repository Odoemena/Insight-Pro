import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { ContactForm } from '../../components/shared/ContactForm'
import { PageHero } from '../../components/shared/PageHero'
import { Container } from '../../components/ui/Container'
import { site } from '../../content/site'

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Questions about an apartment, a long stay or a booking? Get in touch with InsightPro in Birmingham.',
}

export default function ContactPage() {
  const rows = [
    { icon: Mail, label: 'Email', value: site.email, href: `mailto:${site.email}` },
    site.phone && { icon: Phone, label: 'Phone', value: site.phone, href: `tel:${site.phone.replace(/\s/g, '')}` },
    site.whatsapp && { icon: MessageCircle, label: 'WhatsApp', value: 'Message us', href: `https://wa.me/${site.whatsapp}` },
    { icon: MapPin, label: 'Where', value: `${site.area}, ${site.city}` },
    { icon: Clock, label: 'Check-in / out', value: `From ${site.checkInFrom} / by ${site.checkOutBy}` },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[]

  return (
    <>
      <PageHero eyebrow="Contact" title="We’re here to" accent="help" intro="Questions about an apartment, a long stay or a booking you have made? Send us a message." />
      <Container className="grid gap-12 pt-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <ul className="space-y-6">
          {rows.map((r) => (
            <li key={r.label} className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy text-gold">
                <r.icon className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <span>
                <span className="eyebrow block">{r.label}</span>
                {r.href ? (
                  <a href={r.href} className="mt-1 block text-lg font-semibold text-ink hover:text-gold-deep">
                    {r.value}
                  </a>
                ) : (
                  <span className="mt-1 block text-lg font-semibold text-ink">{r.value}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
        <ContactForm />
      </Container>
    </>
  )
}
