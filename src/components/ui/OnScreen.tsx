'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * A div that adds `activeClassName` only while it is on screen. Used for the endless scrolling
 * bands, so the phone is not animating (and holding in memory) strips nobody can see.
 */
export function OnScreen({ className = '', activeClassName, children }: { className?: string; activeClassName: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '100px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={`${className} ${visible ? activeClassName : ''}`}>
      {children}
    </div>
  )
}
