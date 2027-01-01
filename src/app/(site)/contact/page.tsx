import type { Metadata } from 'next'
import { Clock, Mail, MapPin, MessageCircle, Phone, Reply } from 'lucide-react'
import { ContactForm } from '../../../components/shared/ContactForm'
import { PageHeader } from '../../../components/shared/PageHeader'
import { Container } from '../../../components/ui/Container'
import { site } from '../../../content/site'
import { getSettings, getStays } from '../../../server/public'

export const metadata: Metadata = {
  title: 'Contact us',
  description: 'Questions about an apartment, a long stay or a booking? Get in touch with InsightPro in Birmingham.',
}

export default async function ContactPage() {
  const [{ business, policy }, stays] = await Promise.all([getSettings(), getStays()])
  const rows = [
    { icon: Mail, label: 'Email', value: business.email, href: `mailto:${business.email}` },
    business.phone && { icon: Phone, label: 'Phone', value: business.phone, href: `tel:${business.phone.replace(/\s/g, '')}` },
    business.whatsapp && { icon: MessageCircle, label: 'WhatsApp', value: 'Message us', href: `https://wa.me/${business.whatsapp}` },
    business.replyTime && { icon: Reply, label: 'Replies', value: `We usually reply ${business.replyTime}` },
    { icon: MapPin, label: 'Where', value: `${site.area}, ${site.city}` },
    { icon: Clock, label: 'Check-in / out', value: `From ${policy.checkInFrom} / by ${policy.checkOutBy}` },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[]

  return (
    <>
      <PageHeader title="Contact us" intro="Questions about an apartment, a long stay or a booking you have made? Send us a message." />
      <Container className="grid gap-10 pt-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <ul className="space-y-5">
          {rows.map((r) => (
            <li key={r.label} className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-brass-light">
                <r.icon className="h-5 w-5" strokeWidth={1.7} />
              </span>
              <span>
                <span className="block text-sm text-muted">{r.label}</span>
                {r.href ? (
                  <a href={r.href} className="block font-bold text-ink hover:underline">
                    {r.value}
                  </a>
                ) : (
                  <span className="block font-bold text-ink">{r.value}</span>
                )}
              </span>
            </li>
          ))}
        </ul>
        <ContactForm stayNames={stays.map((s) => s.name)} />
      </Container>
    </>
  )
}
