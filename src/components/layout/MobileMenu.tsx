'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { footerLinks } from '../../content/site'
import { useScrollLock } from '../../lib/scrollLock'
import { Logo } from '../ui/Logo'

type Props = { open: boolean; onClose: () => void; email: string }

export function MobileMenu({ open, onClose, email }: Props) {
  const pathname = usePathname() ?? '/'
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
          className="fixed inset-0 z-[60] flex flex-col bg-navy-deep text-white"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-5">
            <Logo tone="light" />
            <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 pt-6">
            <p className="eyebrow text-brass-light">Menu</p>
            <ul className="mt-3">
              {footerLinks.map((l, i) => (
                <motion.li key={l.to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.4 }}>
                  <Link
                    href={l.to}
                    aria-current={pathname === l.to ? 'page' : undefined}
                    className="flex items-center justify-between border-b border-white/10 py-4 font-display text-3xl text-white aria-[current=page]:text-brass-light"
                  >
                    {l.label} <ChevronRight className="h-5 w-5 text-white/40" />
                  </Link>
                </motion.li>
              ))}
            </ul>
          </nav>
          <div className="space-y-4 border-t border-white/10 p-5">
            <Link
              href="/stays"
              className="flex h-14 w-full items-center justify-center rounded-full bg-brass-light text-sm font-semibold tracking-[0.16em] text-navy-deep uppercase"
            >
              Check availability
            </Link>
            <p className="text-center text-sm text-white/60">
              Questions?{' '}
              <a href={`mailto:${email}`} className="font-semibold text-white underline">
                {email}
              </a>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
