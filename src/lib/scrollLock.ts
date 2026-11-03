'use client'

import { useEffect } from 'react'

let locks = 0

/** Freezes page scrolling while something sits on top of it (menu, date picker sheet, photo viewer). */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    locks++
    document.documentElement.style.overflow = 'hidden'
    return () => {
      locks = Math.max(0, locks - 1)
      if (locks === 0) document.documentElement.style.overflow = ''
    }
  }, [locked])
}
