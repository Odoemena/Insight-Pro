'use client'

import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Photo } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'

type Props = { photos: Photo[]; sizes: string; eager?: boolean; className?: string }

/** Swipe (phones) or arrow through a few photos without leaving the list, as on Airbnb */
export function PhotoCarousel({ photos, sizes, eager, className = '' }: Props) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const go = (e: React.MouseEvent, delta: number) => {
    // Inside a link: move the photos, do not open the apartment
    e.preventDefault()
    e.stopPropagation()
    const next = Math.max(0, Math.min(photos.length - 1, index + delta))
    track.current?.scrollTo({ left: next * track.current.clientWidth, behavior: 'smooth' })
  }

  return (
    <div className={`group/carousel relative overflow-hidden bg-surface ${className}`}>
      <div
        ref={track}
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
      >
        {photos.map((p, i) => (
          <div key={p.src} className="h-full w-full shrink-0 snap-center">
            <PhotoFrame photo={i === 0 ? p : { ...p, alt: '' }} sizes={sizes} eager={eager && i === 0} />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <>
          {index > 0 && (
            <button
              type="button"
              onClick={(e) => go(e, -1)}
              aria-label="Previous photo"
              className="absolute top-1/2 left-2.5 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow opacity-0 transition-opacity group-hover/carousel:opacity-100 sm:flex"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          {index < photos.length - 1 && (
            <button
              type="button"
              onClick={(e) => go(e, 1)}
              aria-label="Next photo"
              className="absolute top-1/2 right-2.5 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-ink shadow opacity-0 transition-opacity group-hover/carousel:opacity-100 sm:flex"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
          <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex justify-center gap-1.5" aria-hidden="true">
            {photos.map((p, i) => (
              <span key={p.src} className={`h-1.5 w-1.5 rounded-full transition-colors ${i === index ? 'bg-white' : 'bg-white/55'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
