'use client'

import { useEffect } from 'react'
import type Lenis from 'lenis'

/*
 * Smooth wheel and trackpad scrolling with Lenis, set up like the reference site: the page
 * eases towards where you scrolled (lerp 0.12) instead of jumping in steps. Phones keep
 * their own native touch scrolling. Skipped for visitors who ask for reduced motion.
 * The library is loaded after the page appears, so it never delays the first paint.
 */

let lenis: Lenis | null = null
let pauses = 0

export async function startSmoothScroll(headerOffset: number): Promise<() => void> {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {}
  const { default: LenisClass } = await import('lenis')
  lenis = new LenisClass({
    autoRaf: true,
    lerp: 0.12,
    stopInertiaOnNavigate: true,
    // Plain #links (e.g. "Reserve your seat") land just below the menu bar, like router links do
    anchors: { offset: -headerOffset },
  })
  if (pauses > 0) lenis.stop()
  return () => {
    lenis?.destroy()
    lenis = null
  }
}

/** Scrolls to a position: instantly (page changes) or with a glide (same-page links). */
export function scrollToY(top: number, smooth = false) {
  if (lenis) lenis.scrollTo(top, { immediate: !smooth, force: true })
  else window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' })
}

/** Freezes page scrolling while something sits on top of it (menu, photo viewer). */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    pauses++
    lenis?.stop()
    return () => {
      pauses = Math.max(0, pauses - 1)
      if (pauses === 0) lenis?.start()
    }
  }, [locked])
}
