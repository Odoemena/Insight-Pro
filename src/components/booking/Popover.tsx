'use client'

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useScrollLock } from '../../lib/scrollLock'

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

/** Height of the sticky menu bar plus a little breathing room */
const HEADER_SPACE = 84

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

  // A panel that runs off the screen scrolls into view: a drop-down past the bottom (without pushing its field under
  // the menu bar), or one opening upwards that would sit under the menu bar
  useEffect(() => {
    if (!open || sheet) return
    const frame = requestAnimationFrame(() => {
      const box = panel.current?.getBoundingClientRect()
      const field = anchor.current?.getBoundingClientRect()
      if (!box || !field) return
      if (above) {
        if (box.top < HEADER_SPACE) window.scrollBy({ top: box.top - HEADER_SPACE, behavior: 'smooth' })
        return
      }
      const overflow = box.bottom - window.innerHeight + 16
      const room = field.top - HEADER_SPACE
      if (overflow > 0 && room > 0) window.scrollBy({ top: Math.min(overflow, room), behavior: 'smooth' })
    })
    return () => cancelAnimationFrame(frame)
  }, [open, sheet, anchor, above])

  const place = align === 'right' ? 'right-0' : align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0'

  return (
    <AnimatePresence>
      {open &&
        (sheet ? (
          <motion.div key="sheet" className="fixed inset-0 z-[80]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/40" />
            <motion.div
              ref={panel}
              role="dialog"
              aria-label={title}
              data-lenis-prevent
              className="absolute inset-x-0 bottom-0 max-h-[92vh] overflow-y-auto rounded-t-2xl bg-white px-5 pt-4 pb-6 shadow-2xl"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-lg font-bold text-ink">{title}</p>
                <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink">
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
            className={`absolute z-[70] ${above ? 'bottom-full mb-3' : 'top-full mt-3'} ${place} rounded-2xl border border-line bg-white p-4 shadow-[0_20px_50px_-20px_rgb(16_27_55/0.35)] ${className}`}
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
