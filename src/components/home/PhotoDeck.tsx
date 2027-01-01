'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import type { Photo } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'

export type DeckCard = { slug: string; name: string; price: string; detail: string; note: { label: string; free: boolean }; photo: Photo }

/* Where each card sits in the pile, front to back */
const SPOTS = [
  { rotate: -3, x: 0, y: 0, scale: 1 },
  { rotate: 5, x: 46, y: -18, scale: 0.94 },
  { rotate: -8, x: -40, y: -30, scale: 0.88 },
  { rotate: 10, x: 70, y: -44, scale: 0.82 },
]

/**
 * The apartments as a pile of photo cards. Every few seconds the front card slips to the back;
 * hovering pauses the shuffle, and a click on any card brings it to the front (or opens it, if it
 * is already there).
 */
export function PhotoDeck({ cards }: { cards: DeckCard[] }) {
  const [order, setOrder] = useState(() => cards.map((_, i) => i))
  const [paused, setPaused] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce || paused || cards.length < 2) return
    const t = setInterval(() => setOrder((o) => [...o.slice(1), o[0]]), 3200)
    return () => clearInterval(t)
  }, [reduce, paused, cards.length])

  return (
    <div
      className="relative mx-auto aspect-[4/5] w-full max-w-[360px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {cards.map((c, i) => {
        const place = order.indexOf(i)
        const spot = SPOTS[Math.min(place, SPOTS.length - 1)]
        const front = place === 0
        return (
          <motion.div
            key={c.slug}
            className="absolute inset-0"
            style={{ zIndex: cards.length - place }}
            animate={{ rotate: spot.rotate, x: spot.x, y: spot.y, scale: spot.scale, opacity: place < SPOTS.length ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 140, damping: 20 }}
          >
            <Link
              href={`/stays/${c.slug}`}
              tabIndex={front ? 0 : -1}
              aria-hidden={!front || undefined}
              onClick={(e) => {
                if (front) return
                e.preventDefault()
                setOrder((o) => [i, ...o.filter((n) => n !== i)])
              }}
              className="group relative block h-full overflow-hidden rounded-[28px] bg-night-soft shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/10"
            >
              <PhotoFrame photo={c.photo} eager={i === 0} sizes="420px" className="transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/10 to-transparent" />
              <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-ink backdrop-blur">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${c.note.free ? 'animate-glow bg-green-500' : 'bg-muted'}`} />
                {c.note.label}
              </span>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                <div>
                  <p className="font-display text-2xl font-bold uppercase">{c.name}</p>
                  <p className="text-sm text-white/70">{c.detail}</p>
                </div>
                <span className="flex h-11 shrink-0 items-center gap-1 rounded-full bg-amber px-4 text-sm font-bold text-ink">
                  {c.price} <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          </motion.div>
        )
      })}
    </div>
  )
}
