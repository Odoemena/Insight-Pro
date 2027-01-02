'use client'

import { useEffect, useState } from 'react'
import { ArrowUpRight, Menu } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navLinks } from '../../content/site'
import { Logo } from '../ui/Logo'

const isActive = (to: string, pathname: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/'))

/**
 * A floating pill. Over the home page's night hero it is dark glass with white links; once the
 * guest scrolls, and on every other page, it turns into a white pill with a soft shadow.
 */
export function Header({ onOpenMenu }: { onOpenMenu: () => void }) {
  const pathname = usePathname() ?? '/'
  // The checkout keeps the bar minimal so nothing pulls the guest away from paying
  const checkout = pathname.startsWith('/book/')
  const overHero = pathname === '/'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!overHero) return
    const onScroll = () => setScrolled(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [overHero])

  const dark = overHero && !scrolled

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={`mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 rounded-full border pr-2 pl-5 transition-[background-color,border-color,box-shadow] duration-500 sm:pl-6 ${
          dark
            ? 'border-white/15 bg-white/[0.06] md:backdrop-blur-xl'
            : 'border-line bg-white/95 shadow-[0_18px_40px_-24px_rgb(10_10_12/0.45)] md:bg-white/90 md:backdrop-blur-xl'
        }`}
      >
        <Logo tone={dark ? 'light' : 'dark'} />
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
                      className={`block rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                        dark
                          ? active
                            ? 'bg-white/15 text-white'
                            : 'text-white/75 hover:bg-white/10 hover:text-white'
                          : active
                            ? 'bg-ink text-white'
                            : 'text-text hover:bg-surface hover:text-ink'
                      }`}
                    >
                      {l.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
        <div className="flex items-center gap-2">
          {checkout ? (
            <span className="tag pr-4 text-muted">Secure checkout</span>
          ) : (
            <>
              <Link
                href="/stays"
                className="group hidden h-12 items-center gap-1.5 rounded-full bg-amber pr-4 pl-5 text-sm font-bold text-ink transition-colors hover:bg-amber-hover sm:inline-flex"
              >
                Book direct
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <button
                type="button"
                onClick={onOpenMenu}
                className={`flex h-12 w-12 items-center justify-center rounded-full md:hidden ${dark ? 'bg-white/10 text-white' : 'bg-surface text-ink'}`}
                aria-label="Open menu"
                aria-controls="mobile-menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
