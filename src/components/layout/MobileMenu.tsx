'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronRight, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { footerLinks } from '../../content/site'
import { useScrollLock } from '../../lib/scrollLock'
import { ButtonLink } from '../ui/Button'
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
          className="fixed inset-0 z-[60] flex flex-col bg-white"
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 24 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex h-[68px] items-center justify-between border-b border-line px-5">
            <Logo />
            <button type="button" onClick={onClose} className="flex h-10 w-10 items-center justify-center rounded-full border border-line-strong text-ink" aria-label="Close menu">
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="flex-1 px-5 pt-2">
            <ul>
              {footerLinks.map((l) => (
                <li key={l.to}>
                  <Link href={l.to} className="flex items-center justify-between border-b border-line py-4 text-lg font-semibold text-ink">
                    {l.label} <ChevronRight className="h-5 w-5 text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-3 border-t border-line p-5">
            <ButtonLink to="/stays" variant="book" size="lg" className="w-full">
              Check availability
            </ButtonLink>
            <p className="text-center text-sm text-muted">
              Questions?{' '}
              <a href={`mailto:${email}`} className="font-semibold text-ink underline">
                {email}
              </a>
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
