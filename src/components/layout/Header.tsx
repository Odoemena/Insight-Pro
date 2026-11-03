'use client'

import { useEffect, useState } from 'react'
import { Menu } from 'lucide-react'
import { ButtonLink } from '../ui/Button'
import { Container } from '../ui/Container'
import { Logo } from '../ui/Logo'
import { NavPill } from './NavPill'

type Props = {
  /** On the home page the bar floats over the hero photo, then turns solid once you scroll */
  overlay: boolean
  onOpenMenu: () => void
}

const SOLID_AFTER_PX = 40

export function Header({ overlay, onOpenMenu }: Props) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!overlay) return
    const onScroll = () => setScrolled(window.scrollY > SOLID_AFTER_PX)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [overlay])

  const clear = overlay && !scrolled

  return (
    <header
      className={`${overlay ? 'fixed' : 'sticky'} inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-500 ease-soft ${
        clear ? 'border-transparent bg-transparent' : 'border-line/80 bg-cream/85 shadow-[0_8px_30px_-24px_rgb(16_27_55/0.5)] backdrop-blur-md'
      }`}
    >
      <Container className="flex h-[76px] items-center justify-between gap-6">
        <Logo tone={clear ? 'light' : 'dark'} />
        <div className="hidden md:block">
          <NavPill id="header" variant={clear ? 'glass' : 'solid'} />
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <ButtonLink to="/stays" size="sm" variant={clear ? 'gold' : 'primary'}>
              Book a stay
            </ButtonLink>
          </div>
          <button
            type="button"
            onClick={onOpenMenu}
            className={`flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold md:hidden ${
              clear ? 'border-cream/40 bg-navy/30 text-cream backdrop-blur-md' : 'border-line bg-white text-ink'
            }`}
            aria-label="Open menu"
            aria-controls="mobile-menu"
          >
            <Menu className="h-4 w-4" />
            Menu
          </button>
        </div>
      </Container>
    </header>
  )
}
