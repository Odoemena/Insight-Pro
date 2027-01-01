'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { Photo } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'

export type IndexRow = {
  slug: string
  name: string
  tagline: string
  detail: string
  price: string
  cleaning: string
  rating?: string
  note: { label: string; free: boolean }
  photo: Photo
}

/**
 * The apartments as a big typographic list. On a computer, a photo of the apartment follows the
 * pointer while it is over a row; on phones each row shows its photo instead.
 */
export function ApartmentIndex({ rows }: { rows: IndexRow[] }) {
  const [active, setActive] = useState<number | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 28 })
  const sy = useSpring(y, { stiffness: 260, damping: 28 })

  return (
    <div
      className="relative"
      onMouseMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        x.set(e.clientX - box.left)
        y.set(e.clientY - box.top)
      }}
      onMouseLeave={() => setActive(null)}
    >
      <ul className="border-t border-white/15">
        {rows.map((r, i) => (
          <li key={r.slug} onMouseEnter={() => setActive(i)}>
            <Link
              href={`/stays/${r.slug}`}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="group grid gap-y-5 border-b border-white/15 py-7 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-x-10 lg:py-7"
            >
              <div className="overflow-hidden rounded-2xl lg:hidden">
                <PhotoFrame photo={r.photo} sizes="100vw" className="aspect-[16/10]" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[7vw] leading-none font-extrabold text-white uppercase transition-all duration-300 group-hover:text-amber motion-safe:group-hover:translate-x-3 sm:text-4xl lg:text-5xl xl:text-[3.5rem]">
                  {r.name.replace(/^The /, '')}
                </p>
                <p className="mt-2 text-white/55">{r.tagline}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">{r.detail}</span>
                  {r.rating && <span className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">★ {r.rating}</span>}
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">
                    <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${r.note.free ? 'bg-green-400' : 'bg-white/40'}`} />
                    {r.note.label}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 lg:justify-end">
                <p className="lg:text-right">
                  <span className="block text-xs text-white/50">from</span>
                  <span className="font-display text-2xl font-bold text-white">{r.price}</span>
                  <span className="block text-xs text-white/50">{r.cleaning}</span>
                </p>
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/20 text-white transition-all duration-300 group-hover:rotate-45 group-hover:border-amber group-hover:bg-amber group-hover:text-ink">
                  <ArrowUpRight className="h-6 w-6" />
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      {/* The photo that follows the pointer (computers only) */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 hidden lg:block"
        style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
      >
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key={rows[active].slug}
              className="h-[220px] w-[180px] overflow-hidden rounded-3xl shadow-[0_30px_60px_-20px_rgb(0_0_0/0.8)] ring-1 ring-white/20"
              initial={{ opacity: 0, scale: 0.7, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: -3 }}
              exit={{ opacity: 0, scale: 0.8, rotate: 4 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <PhotoFrame photo={rows[active].photo} sizes="220px" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}
