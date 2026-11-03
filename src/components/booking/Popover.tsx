'use client'

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useScrollLock } from '../../lib/smoothScroll'

type Props = {
  open: boolean
  onClose: () => void
  /** The field that opened it; clicks on it are not treated as "outside" */
  anchor: RefObject<HTMLElement | null>
  title: string
  children: ReactNode
  /** Panel placement on larger screens */
  align?: 'left' | 'right' | 'center'
  /** Opens upwards (for fields near the bottom of the screen) */
  above?: boolean
  className?: string
}

const isPhone = () => window.matchMedia('(max-width: 639px)').matches

/**
 * A panel for a search field: drops down under the field on larger screens and slides up
 * from the bottom as a sheet on phones, where there is no room beside the field.
 */
export function Popover({ open, onClose, anchor, title, children, align = 'left', above = false, className = '' }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const [sheet, setSheet] = useState(false)
  useScrollLock(open && sheet)

  useEffect(() => {
    if (!open) return
    setSheet(isPhone())
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (panel.current?.contains(t) || anchor.current?.contains(t)) return
      onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        ;(anchor.current?.querySelector('button') ?? anchor.current)?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose, anchor])

  const place = align === 'right' ? 'right-0' : align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0'

  return (
    <AnimatePresence>
      {open &&
        (sheet ? (
          <motion.div key="sheet" className="fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-navy/40 backdrop-blur-[2px]" />
            <motion.div
              ref={panel}
              role="dialog"
              aria-label={title}
              data-lenis-prevent
              className="absolute inset-x-0 bottom-0 max-h-[88vh] overflow-y-auto rounded-t-[28px] bg-cream px-5 pt-4 pb-8 shadow-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="font-display text-2xl text-ink">{title}</p>
                <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full bg-sand text-ink">
                  <X className="h-5 w-5" />
                </button>
              </div>
              {children}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="drop"
            ref={panel}
            role="dialog"
            aria-label={title}
            className={`absolute z-[70] ${above ? 'bottom-full mb-3' : 'top-full mt-3'} ${place} rounded-[24px] border border-line bg-cream p-5 shadow-[0_30px_60px_-30px_rgb(16_27_55/0.45)] ${className}`}
            initial={{ opacity: 0, y: above ? 8 : -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: above ? 8 : -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        ))}
    </AnimatePresence>
  )
}
