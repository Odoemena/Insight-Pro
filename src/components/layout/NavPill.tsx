'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { navLinks } from '../../content/site'

type Props = {
  /** `glass` sits over the hero photo */
  variant?: 'solid' | 'glass'
  /** Distinguishes the shared-layout animation of each pill instance */
  id: string
}

const SLIDE = { type: 'spring', stiffness: 380, damping: 32 } as const

const isActive = (to: string, pathname: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/'))

export function NavPill({ variant = 'solid', id }: Props) {
  const pathname = usePathname() ?? '/'
  const glass = variant === 'glass'

  const activeIndex = navLinks.findIndex((l) => isActive(l.to, pathname))
  // The highlight slides only between neighbouring items; a longer jump fades it in at its new place
  const previousIndex = useRef(activeIndex)
  const adjacent = previousIndex.current >= 0 && activeIndex >= 0 && Math.abs(previousIndex.current - activeIndex) === 1
  useEffect(() => {
    previousIndex.current = activeIndex
  }, [activeIndex])

  return (
    <nav aria-label="Main">
      <ul
        className={`flex items-center gap-1 rounded-full p-1.5 transition-colors duration-500 ${
          glass ? 'border border-white/20 bg-navy/25 backdrop-blur-md' : 'border border-line bg-white/70'
        }`}
      >
        {navLinks.map((link, i) => {
          const active = i === activeIndex
          return (
            <li key={link.to} className="relative">
              {active && (
                <motion.span
                  layoutId={`nav-pill-${id}`}
                  className={`absolute inset-0 rounded-full ${glass ? 'bg-cream' : 'bg-navy'}`}
                  initial={adjacent ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ layout: adjacent ? SLIDE : { duration: 0 }, opacity: { duration: 0.35, ease: 'easeOut' } }}
                />
              )}
              <Link
                href={link.to}
                aria-current={active ? 'page' : undefined}
                className={`relative block rounded-full px-4 py-2 text-[0.9rem] font-semibold transition-colors duration-200 ${
                  active
                    ? glass
                      ? 'text-navy'
                      : 'text-cream'
                    : glass
                      ? 'text-cream/90 hover:bg-white/15 hover:text-white'
                      : 'text-ink/75 hover:bg-navy/[0.06] hover:text-ink'
                }`}
              >
                {link.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
