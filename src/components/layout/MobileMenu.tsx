'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { footerLinks } from '../../content/site'
import { useScrollLock } from '../../lib/scrollLock'
import { Logo } from '../ui/Logo'

type Props = { open: boolean; onClose: () => void; email: string }

export function MobileMenu({ open, onClose, email }: Props) {
  const pathname = usePathname() ?? '/'
  const still = useReducedMotion()
  useScrollLock(open)

  // Close whenever the page changes
  useEffect(() => {
    onClose()
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-night text-white"
          initial={{ opacity: 0, clipPath: still ? 'none' : 'circle(0% at 92% 40px)' }}
          animate={{ opacity: 1, clipPath: still ? 'none' : 'circle(150% at 92% 40px)' }}
          exit={{ opacity: 0, clipPath: still ? 'none' : 'circle(0% at 92% 40px)' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex h-[76px] shrink-0 items-center justify-between px-6">
            <Logo tone="light" />
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-amber text-ink"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 px-6 pt-6">
            <ul>
              {footerLinks.map((l, i) => (
                <motion.li
                  key={l.to}
                  initial={still ? false : { opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    href={l.to}
                    aria-current={pathname === l.to ? 'page' : undefined}
                    className="group flex items-center justify-between border-b border-white/10 py-4 font-display text-4xl font-extrabold uppercase aria-[current=page]:text-amber"
                  >
                    {l.label}
                    <ArrowUpRight className="h-6 w-6 text-white/30 transition-colors group-hover:text-amber" />
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>
          <div className="space-y-4 p-6">
            <Link href="/stays" className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-amber font-bold text-ink">
              Check availability <ArrowRight className="h-5 w-5" />
            </Link>
            <p className="tag text-center text-white/50">
              Questions?{' '}
              <a href={`mailto:${email}`} className="text-white underline underline-offset-4">
                {email}
              </a>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
