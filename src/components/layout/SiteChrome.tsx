'use client'

import { useCallback, useState, type ReactNode } from 'react'
import Link from 'next/link'
import type { Settings } from '../../types'
import { Header } from './Header'
import { MobileMenu } from './MobileMenu'

type Props = { children: ReactNode; email: string; announcement: Settings['announcement'] }

/** The parts of the page that stay put between pages: the notice strip, the menu bar and the phone menu */
export function SiteChrome({ children, email, announcement }: Props) {
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenu = useCallback(() => setMenuOpen(true), [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const notice = announcement.enabled && announcement.text.trim()

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {notice && (
        <div className="bg-navy-deep px-4 py-2.5 text-center text-sm font-medium tracking-wide text-brass-light">
          {announcement.link ? (
            <Link href={announcement.link} className="underline-offset-4 hover:underline">
              {notice}
            </Link>
          ) : (
            notice
          )}
        </div>
      )}
      <Header onOpenMenu={openMenu} />
      <MobileMenu open={menuOpen} onClose={closeMenu} email={email} />
      <main id="main" tabIndex={-1} className="pb-24 outline-none">
        {children}
      </main>
    </>
  )
}
