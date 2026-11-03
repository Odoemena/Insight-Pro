'use client'

import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { scrollToY, startSmoothScroll } from '../../lib/smoothScroll'
import { Header } from './Header'
import { MobileMenu } from './MobileMenu'

/** Breathing room between the menu bar and a section we scroll to */
const SECTION_GAP = 16

/** The parts of the page that stay put between pages: menu bar, phone menu and smooth scrolling */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/'
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenu = useCallback(() => setMenuOpen(true), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])

  // Smooth wheel scrolling, started after the first paint (see lib/smoothScroll)
  useEffect(() => {
    let stop: (() => void) | null = null
    let cancelled = false
    const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 76
    startSmoothScroll(headerHeight + SECTION_GAP).then((s) => (cancelled ? s() : (stop = s)))
    return () => {
      cancelled = true
      stop?.()
    }
  }, [])

  // A new page starts at the top, without gliding through the old one
  useEffect(() => {
    if (!window.location.hash) scrollToY(0)
  }, [pathname])

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header overlay={pathname === '/'} onOpenMenu={openMenu} />
      <MobileMenu open={menuOpen} onClose={closeMenu} />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
    </>
  )
}
