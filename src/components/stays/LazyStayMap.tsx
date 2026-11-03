'use client'

import { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import type { StayMapProps } from './StayMap'

// Leaflet needs the browser, so the map is never rendered on the server
const StayMap = dynamic(() => import('./StayMap'), { ssr: false })

/** The map, downloaded only when it is about to scroll into view */
export function LazyStayMap(props: StayMapProps) {
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)

  useEffect(() => {
    if (!box.current || near) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px' })
    io.observe(box.current)
    return () => io.disconnect()
  }, [near])

  return (
    <div ref={box} className={`h-full w-full bg-surface ${props.className ?? ''}`}>
      {near && <StayMap {...props} />}
    </div>
  )
}
