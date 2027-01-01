'use client'

import { useEffect, useState } from 'react'
import { Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navLinks } from '../../content/site'
import { Container } from '../ui/Container'
import { Logo } from '../ui/Logo'

const isActive = (to: string, pathname: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/'))

/**
 * On the home page the bar floats over the hero photo (cream logo, white links) and turns solid
 * cream once the guest scrolls. Everywhere else it is solid from the start.
 */
export function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname() ?? '/'
  // The checkout keeps the bar minimal so nothing pulls the guest away from paying
  const checkout = pathname.startsWith('/book/')
  const overHero = pathname === '/'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!overHero) return
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [overHero])

  const clear = overHero && !scrolled

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,border-color,box-shadow] duration-500 ${
        clear ? 'border-b border-white/15 bg-transparent' : 'border-b border-line bg-page/92 shadow-[0_8px_30px_-24px_rgb(16_24_40/0.5)] backdrop-blur-md'
      }`}
    >
      <Container className="flex h-[76px] items-center justify-between gap-6">
        <Logo tone={clear ? 'light' : 'dark'} />
        {!checkout && (
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-8">
              {navLinks.map((l) => {
                const active = isActive(l.to, pathname)
                return (
                  <li key={l.to}>
                    <Link
                      href={l.to}
                      aria-current={active ? 'page' : undefined}
                      className={`group relative block py-2 text-[0.78rem] font-semibold tracking-[0.18em] uppercase transition-colors ${
                        clear ? 'text-white/85 hover:text-white' : active ? 'text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {l.label}
                      <span
                        className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-current transition-transform duration-300 ${
                          active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                        } ${clear ? '' : 'text-brass'}`}
                      />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
        <div className="flex items-center gap-2">
          {checkout ? (
            <span className="eyebrow text-muted">Secure checkout</span>
          ) : (
            <>
              <Link
                href="/stays"
                className={`hidden h-11 items-center rounded-full border px-6 text-[0.78rem] font-semibold tracking-[0.18em] uppercase transition-colors sm:inline-flex ${
                  clear ? 'border-white/60 text-white hover:bg-white hover:text-ink' : 'border-coral bg-coral text-white hover:bg-coral-hover'
                }`}
              >
                Book direct
              </Link>
              <button
                type="button"
                onClick={onOpenMenu}
                className={`flex h-11 w-11 items-center justify-center rounded-full border md:hidden ${clear ? 'border-white/50 text-white' : 'border-line-strong text-ink'}`}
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
