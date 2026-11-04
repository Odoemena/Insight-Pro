'use client'

import { Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navLinks } from '../../content/site'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Logo } from '../ui/Logo'

const isActive = (to: string, pathname: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/'))

export function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname() ?? '/'
  // The checkout keeps the bar minimal so nothing pulls the guest away from paying
  const checkout = pathname.startsWith('/book/')

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/90 backdrop-blur-md">
      <Container className="flex h-[68px] items-center justify-between gap-6">
        <Logo />
        {!checkout && (
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {navLinks.map((l) => {
                const active = isActive(l.to, pathname)
                return (
                  <li key={l.to}>
                    <Link
                      href={l.to}
                      aria-current={active ? 'page' : undefined}
                      className={`relative block rounded-lg px-3.5 py-2 text-[0.92rem] font-semibold transition-colors ${
                        active ? 'text-ink' : 'text-muted hover:bg-surface hover:text-ink'
                      }`}
                    >
                      {l.label}
                      {active && <span className="absolute inset-x-3.5 -bottom-[15px] h-[3px] rounded-full bg-amber" />}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
        <div className="flex items-center gap-2">
          {checkout ? (
            <span className="text-sm font-semibold text-muted">Secure checkout</span>
          ) : (
            <>
              <ButtonLink to="/stays" variant="book" size="sm" className="hidden sm:inline-flex">
                Book now
              </ButtonLink>
              <button
                type="button"
                onClick={onOpenMenu}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink md:hidden"
                aria-label="Open menu"
                aria-controls="mobile-menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </Container>
    </header>
  )
}
