'use client'

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useScrollLock } from '../../lib/smoothScroll'
import type { Photo } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'

type Props = {
  title: string
  photos: Photo[]
  /** Index to open at, or null when closed */
  start: number | null
  onClose: () => void
}

export function PhotoViewer({ title, photos, start, onClose }: Props) {
  return <AnimatePresence>{start !== null && <Viewer title={title} photos={photos} start={start} onClose={onClose} />}</AnimatePresence>
}

function Viewer({ title, photos, start, onClose }: { title: string; photos: Photo[]; start: number; onClose: () => void }) {
  useScrollLock(true)
  const [index, setIndex] = useState(start)
  const closeRef = useRef<HTMLButtonElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const count = photos.length
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count)

  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % count)
      if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + count) % count)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      previousFocus?.focus()
    }
  }, [count, onClose])

  // Keep the current thumbnail in view
  useEffect(() => {
    strip.current?.children[index]?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [index])

  // Swipe on touch screens
  const touchX = useRef<number | null>(null)

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} photos`}
      className="fixed inset-0 z-[90] flex flex-col bg-navy-deep/97 text-cream"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <p className="font-display text-xl">{title}</p>
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold tracking-widest text-cream/70 tabular-nums">
            {index + 1} / {count}
          </span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close photos" className="flex h-11 w-11 items-center justify-center rounded-full bg-cream/10 hover:bg-cream/20">
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        className="relative min-h-0 flex-1"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return
          const dx = e.changedTouches[0].clientX - touchX.current
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
          touchX.current = null
        }}
      >
        <AnimatePresence initial={false}>
          <motion.div key={index} className="absolute inset-0 px-2 sm:px-20" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <PhotoFrame photo={photos[index]} eager fit="contain" sizes="100vw" className="bg-transparent" />
          </motion.div>
        </AnimatePresence>
        <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute top-1/2 left-3 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-navy sm:flex">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute top-1/2 right-3 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-navy sm:flex">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <p className="px-4 pt-3 text-center text-sm text-cream/70">{photos[index].alt}</p>
      <div ref={strip} className="no-scrollbar flex gap-2 overflow-x-auto px-4 pt-3 pb-4 sm:justify-center" data-lenis-prevent>
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Photo ${i + 1}`}
            aria-current={i === index}
            className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg transition ${i === index ? 'ring-2 ring-gold' : 'opacity-50 hover:opacity-90'}`}
          >
            <PhotoFrame photo={{ ...p, alt: '' }} sizes="80px" />
          </button>
        ))}
      </div>
    </motion.div>
  )
}
