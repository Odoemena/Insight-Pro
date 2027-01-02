'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion, type PanInfo } from 'motion/react'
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

/** How long the pile waits after someone taps or swipes before it starts shuffling again */
const HOLD_MS = 8000

/**
 * The apartments as a pile of photo cards. Every few seconds the front card slips to the back.
 * Swipe the front card (or tap a dot, or a card peeking out behind) to bring another apartment to
 * the front; tap the front card to open it. Any touch holds the shuffle for a few seconds, and a
 * mouse resting on the pile holds it until the mouse leaves.
 */
export function PhotoDeck({ cards }: { cards: DeckCard[] }) {
  const [order, setOrder] = useState(() => cards.map((_, i) => i))
  const [hovering, setHovering] = useState(false)
  const reduce = useReducedMotion()
  const holdUntil = useRef(0)
  const dragged = useRef(false)
  /** Whether the card under the finger was the front one when the finger went down */
  const pressedFront = useRef(false)

  useEffect(() => {
    if (reduce || hovering || cards.length < 2) return
    const t = setInterval(() => {
      if (Date.now() < holdUntil.current) return
      setOrder((o) => [...o.slice(1), o[0]])
    }, 3200)
    return () => clearInterval(t)
  }, [reduce, hovering, cards.length])

  const hold = () => (holdUntil.current = Date.now() + HOLD_MS)
  const bringToFront = (i: number) => {
    hold()
    setOrder((o) => [i, ...o.filter((n) => n !== i)])
  }
  const next = () => {
    hold()
    setOrder((o) => [...o.slice(1), o[0]])
  }
  const previous = () => {
    hold()
    setOrder((o) => [o[o.length - 1], ...o.slice(0, -1)])
  }

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = Math.abs(info.offset.x) > 60 || Math.abs(info.velocity.x) > 400
    if (swipe) (info.offset.x < 0 ? next : previous)()
    // Let the click that follows a drag know it was a swipe, not a tap
    setTimeout(() => (dragged.current = false), 0)
  }

  const frontIndex = order[0]

  return (
    <div className="mx-auto w-full max-w-[360px]">
      <div
        className="relative aspect-[4/5] w-full"
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovering(true)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && setHovering(false)}
        onFocus={hold}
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
              drag={front && cards.length > 1 ? 'x' : false}
              dragSnapToOrigin
              dragElastic={0.5}
              onDragStart={() => {
                dragged.current = true
                hold()
              }}
              onDragEnd={onDragEnd}
            >
              <Link
                href={`/stays/${c.slug}`}
                tabIndex={front ? 0 : -1}
                aria-hidden={!front || undefined}
                draggable={false}
                onPointerDown={() => {
                  hold()
                  pressedFront.current = front
                }}
                onClick={(e) => {
                  if (dragged.current) return e.preventDefault()
                  // A keyboard "click" (Enter) has no pointer behind it, so go by the current front card
                  if (e.detail === 0 ? front : pressedFront.current) return
                  e.preventDefault()
                  bringToFront(i)
                }}
                className="group relative block h-full touch-pan-y overflow-hidden rounded-[28px] bg-night-soft shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)] ring-1 ring-white/10 select-none"
              >
                <PhotoFrame photo={c.photo} eager={i === 0} sizes="420px" className="pointer-events-none transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/10 to-transparent" />
                <span className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-ink">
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

      {/* One dot per apartment: tap to bring it to the front */}
      {cards.length > 1 && (
        <div className="mt-6 flex items-center justify-center gap-1">
          {cards.map((c, i) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => bringToFront(i)}
              aria-label={`Show ${c.name}`}
              aria-current={i === frontIndex || undefined}
              className="flex h-11 items-center px-1.5"
            >
              <span className={`block h-2 rounded-full transition-all duration-300 ${i === frontIndex ? 'w-8 bg-amber' : 'w-2 bg-white/30'}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
