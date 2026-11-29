import Link from 'next/link'
import { AtSign, Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { footerLinks, policyLinks, site } from '../../content/site'
import type { Settings } from '../../types'
import { NewsletterForm } from '../shared/NewsletterForm'
import { Container } from '../ui/Container'
import { Logo } from '../ui/Logo'

/** `business` is the contact details from the admin Settings */
export function Footer({ business }: { business: Settings['business'] }) {
  return (
    <footer className="mt-20">
      {/* Sign-up for offers (with consent, as UK rules require) */}
      <div className="border-t border-line bg-surface">
        <Container className="grid gap-8 py-12 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <h2 className="text-2xl font-bold">Get offers before anyone else</h2>
            <p className="mt-2 max-w-md text-text">Direct-booking deals and new apartments, by email. No more than once a month.</p>
          </div>
          <NewsletterForm />
        </Container>
      </div>

      <div className="bg-ink text-white/75">
        <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="max-w-xs">
            <Logo tone="light" />
            <p className="mt-5 text-sm leading-relaxed">{site.description}</p>
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Explore</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {footerLinks.map((l) => (
                <li key={l.to}>
                  <Link href={l.to} className="hover:text-coral">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Policies</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {policyLinks.map((l) => (
                <li key={l.to}>
                  <Link href={l.to} className="hover:text-coral">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">Contact</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href={`mailto:${business.email}`} className="inline-flex items-center gap-2.5 hover:text-coral">
                  <Mail className="h-4 w-4 text-coral" /> {business.email}
                </a>
              </li>
              {business.phone && (
                <li>
                  <a href={`tel:${business.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2.5 hover:text-coral">
                    <Phone className="h-4 w-4 text-coral" /> {business.phone}
                  </a>
                </li>
              )}
              {business.whatsapp && (
                <li>
                  <a href={`https://wa.me/${business.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 hover:text-coral">
                    <MessageCircle className="h-4 w-4 text-coral" /> WhatsApp
                  </a>
                </li>
              )}
              {business.instagram && (
                <li>
                  <a href={business.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2.5 hover:text-coral">
                    <AtSign className="h-4 w-4 text-coral" /> Instagram
                  </a>
                </li>
              )}
              <li className="inline-flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-coral" /> {site.area}, {site.city}
              </li>
            </ul>
          </div>
        </Container>
        <Container className="flex flex-col gap-2 border-t border-white/10 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.year} {site.legalName}. All rights reserved.
          </p>
          <p className="inline-flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5" /> Secure payments by Stripe
          </p>
        </Container>
      </div>
    </footer>
  )
}
