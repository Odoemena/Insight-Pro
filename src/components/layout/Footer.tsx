import Link from 'next/link'
import { AtSign, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
const markCream = '/brand/mark-cream.webp'
import { footerLinks, policyLinks, site } from '../../content/site'
import { NewsletterForm } from '../shared/NewsletterForm'
import { Container } from '../ui/Container'
import { Logo } from '../ui/Logo'

export function Footer() {
  return (
    <footer className="texture-arches-gold relative mt-24 overflow-hidden bg-navy text-cream/75">
      {/* The arch mark, large and faint, rising from the corner */}
      <img src={markCream} alt="" aria-hidden="true" className="pointer-events-none absolute -right-20 -bottom-24 w-[420px] opacity-[0.04]" />

      <Container className="relative grid gap-12 border-b border-cream/10 py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <p className="eyebrow text-gold">Offers and news</p>
          <h2 className="mt-4 max-w-md font-display text-4xl leading-tight text-cream sm:text-[2.6rem]">
            First to hear about <em className="text-gold">quiet-week rates</em>
          </h2>
          <p className="mt-4 max-w-md leading-relaxed">Occasional emails with direct-booking offers and new apartments. Never more than once a month.</p>
        </div>
        <div className="lg:pt-8">
          <NewsletterForm tone="light" />
        </div>
      </Container>

      <Container className="relative grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="max-w-xs">
          <Logo tone="light" />
          <p className="mt-6 leading-relaxed">{site.description}</p>
        </div>

        <div>
          <h2 className="eyebrow text-gold">Explore</h2>
          <ul className="mt-6 space-y-3">
            {footerLinks.map((link) => (
              <li key={link.to}>
                <Link href={link.to} className="text-cream transition-colors hover:text-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-gold">Good to know</h2>
          <ul className="mt-6 space-y-3">
            {policyLinks.map((link) => (
              <li key={link.to}>
                <Link href={link.to} className="text-cream transition-colors hover:text-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow text-gold">Get in touch</h2>
          <ul className="mt-6 space-y-4 text-cream">
            <li>
              <a href={`mailto:${site.email}`} className="inline-flex items-center gap-3 transition-colors hover:text-gold">
                <Mail className="h-4 w-4 text-gold" /> {site.email}
              </a>
            </li>
            {site.phone && (
              <li>
                <a href={`tel:${site.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-3 transition-colors hover:text-gold">
                  <Phone className="h-4 w-4 text-gold" /> {site.phone}
                </a>
              </li>
            )}
            {site.whatsapp && (
              <li>
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 transition-colors hover:text-gold">
                  <MessageCircle className="h-4 w-4 text-gold" /> WhatsApp us
                </a>
              </li>
            )}
            {site.instagram && (
              <li>
                <a href={site.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 transition-colors hover:text-gold">
                  <AtSign className="h-4 w-4 text-gold" /> Instagram
                </a>
              </li>
            )}
            <li className="inline-flex items-start gap-3">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold" />
              <span>
                {site.area}
                <span className="block text-cream/60">{site.city}, United Kingdom</span>
              </span>
            </li>
          </ul>
        </div>
      </Container>

      <Container className="relative flex flex-col gap-2 border-t border-cream/10 py-7 text-sm text-cream/55 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {site.year} {site.legalName}. All rights reserved.
        </p>
        <p className="flex items-center gap-2">
          <img src={markCream} alt="" className="h-4 w-4 opacity-60" /> Secure payments by Stripe
        </p>
      </Container>
    </footer>
  )
}
