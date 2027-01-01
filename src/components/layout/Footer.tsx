import Link from 'next/link'
import { ArrowUpRight, AtSign, Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { footerLinks, policyLinks, site } from '../../content/site'
import type { Settings } from '../../types'
import { NewsletterForm } from '../shared/NewsletterForm'
import { Container } from '../ui/Container'
import { Logo } from '../ui/Logo'

function FooterList({ title, links }: { title: string; links: { to: string; label: string }[] }) {
  return (
    <div>
      <h2 className="tag text-white/45">{title}</h2>
      <ul className="mt-5 space-y-3">
        {links.map((l) => (
          <li key={l.to}>
            <Link href={l.to} className="group inline-flex items-center gap-1 text-white/80 transition-colors hover:text-amber">
              {l.label}
              <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** `business` is the contact details from the admin Settings */
export function Footer({ business }: { business: Settings['business'] }) {
  const contact = 'inline-flex items-center gap-2.5 text-white/80 transition-colors hover:text-amber'
  return (
    <footer className="bg-night text-white">
      {/* Sign-up for offers (with consent, as UK rules require) */}
      <Container className="grid gap-10 border-b border-white/10 pt-24 pb-16 lg:grid-cols-[1fr_1.1fr] lg:items-end">
        <div>
          <p className="tag flex items-center gap-2.5 text-white/50">
            <span aria-hidden="true" className="h-2 w-2 bg-amber" />
            The InsightPro list
          </p>
          <h2 className="mt-5 text-4xl leading-[0.95] font-extrabold text-white uppercase sm:text-5xl">
            Deals land
            <br />
            <span className="text-amber">here first.</span>
          </h2>
          <p className="mt-5 max-w-md text-white/60">Direct-booking offers and new apartments, by email. Once a month at most.</p>
        </div>
        <NewsletterForm tone="light" />
      </Container>

      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div className="max-w-xs">
          <Logo tone="light" />
          <p className="mt-6 text-sm leading-relaxed text-white/60">{site.description}</p>
        </div>
        <FooterList title="Explore" links={footerLinks} />
        <FooterList title="Policies" links={policyLinks} />
        <div>
          <h2 className="tag text-white/45">Contact</h2>
          <ul className="mt-5 space-y-3.5 text-sm">
            <li>
              <a href={`mailto:${business.email}`} className={contact}>
                <Mail className="h-4 w-4 text-amber" /> {business.email}
              </a>
            </li>
            {business.phone && (
              <li>
                <a href={`tel:${business.phone.replace(/\s/g, '')}`} className={contact}>
                  <Phone className="h-4 w-4 text-amber" /> {business.phone}
                </a>
              </li>
            )}
            {business.whatsapp && (
              <li>
                <a href={`https://wa.me/${business.whatsapp}`} target="_blank" rel="noreferrer" className={contact}>
                  <MessageCircle className="h-4 w-4 text-amber" /> WhatsApp
                </a>
              </li>
            )}
            {business.instagram && (
              <li>
                <a href={business.instagram} target="_blank" rel="noreferrer" className={contact}>
                  <AtSign className="h-4 w-4 text-amber" /> Instagram
                </a>
              </li>
            )}
            <li className="inline-flex items-start gap-2.5 text-white/80">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber" /> {site.area}, {site.city}
            </li>
          </ul>
        </div>
      </Container>

      <Container className="flex flex-col gap-3 border-t border-white/10 py-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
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
        <p className="tag inline-flex items-center gap-1.5">
          <Lock className="h-3.5 w-3.5" /> Secure payments by Stripe
        </p>
      </Container>
    </footer>
  )
}
