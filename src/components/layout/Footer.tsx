import Link from 'next/link'
import { AtSign, Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { footerLinks, policyLinks, site } from '../../content/site'
import type { Settings } from '../../types'
import { NewsletterForm } from '../shared/NewsletterForm'
import { Container } from '../ui/Container'
import { Logo } from '../ui/Logo'

/** `business` is the contact details from the admin Settings */
export function Footer({ business }: { business: Settings['business'] }) {
  const contact = [
    { href: `mailto:${business.email}`, icon: Mail, label: business.email },
    business.phone && { href: `tel:${business.phone.replace(/\s/g, '')}`, icon: Phone, label: business.phone },
    business.whatsapp && { href: `https://wa.me/${business.whatsapp}`, icon: MessageCircle, label: 'WhatsApp', external: true },
    business.instagram && { href: business.instagram, icon: AtSign, label: 'Instagram', external: true },
  ].filter((c) => !!c)

  return (
    <footer className="bg-navy-deep text-white/70">
      {/* Sign-up for offers (with consent, as UK rules require) */}
      <Container className="grid gap-10 border-b border-white/10 py-16 sm:py-20 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <p className="eyebrow text-brass-light">The InsightPro list</p>
          <h2 className="mt-4 text-4xl leading-tight !text-white sm:text-5xl">
            Offers before
            <span className="text-brass-light italic"> anyone else.</span>
          </h2>
          <p className="mt-4 max-w-md">Direct-booking deals and new apartments, by email. No more than once a month.</p>
        </div>
        <NewsletterForm tone="light" />
      </Container>

      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]">
        <div className="max-w-xs">
          <Logo tone="light" />
          <p className="mt-6 text-sm leading-relaxed">{site.description}</p>
        </div>
        <FooterList title="Explore" links={footerLinks} />
        <FooterList title="Policies" links={policyLinks} />
        <div>
          <h2 className="eyebrow font-sans text-brass-light">Contact</h2>
          <ul className="mt-5 space-y-3.5 text-sm">
            {contact.map((c) => (
              <li key={c.href}>
                <a
                  href={c.href}
                  {...('external' in c && c.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="inline-flex items-center gap-3 transition-colors hover:text-white"
                >
                  <c.icon className="h-4 w-4 text-brass-light" /> {c.label}
                </a>
              </li>
            ))}
            <li className="inline-flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brass-light" /> {site.area}, {site.city}
            </li>
          </ul>
        </div>
      </Container>

      <Container className="flex flex-col gap-3 border-t border-white/10 py-7 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {site.year} {business.legalName || site.legalName}. All rights reserved.
          {business.companyNumber && (
            <>
              {' '}
              Company no. {business.companyNumber}
              {business.registeredIn && `, registered in ${business.registeredIn}`}. Registered office: {business.registeredOffice}.
            </>
          )}
        </p>
        <p className="inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" /> Secure payments by Stripe
        </p>
      </Container>
    </footer>
  )
}

function FooterList({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h2 className="eyebrow font-sans text-brass-light">{title}</h2>
      <ul className="mt-5 space-y-3 text-sm">
        {links.map((l) => (
          <li key={l.to}>
            <Link href={l.to} className="transition-colors hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
