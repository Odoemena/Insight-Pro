'use client'

import { useState } from 'react'
import { Grid2x2 } from 'lucide-react'
import type { Stay } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'
import { PhotoViewer } from './PhotoViewer'

/** The opening photo grid: a tall arched lead photo with four beside it (one sliding row on phones) */
export function StayGallery({ stay }: { stay: Stay }) {
  const [open, setOpen] = useState<number | null>(null)
  const photos = stay.gallery
  const side = photos.slice(1, 5)

  return (
    <>
      {/* Phones: a swipeable row */}
      <div className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 sm:hidden" data-lenis-prevent>
        {photos.map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            className={`relative aspect-[4/5] w-[78%] shrink-0 snap-center overflow-hidden ${i === 0 ? 'arch' : 'rounded-2xl'}`}
          >
            <PhotoFrame photo={p} eager={i === 0} sizes="78vw" />
          </button>
        ))}
      </div>

      {/* Larger screens */}
      <div className="relative hidden h-[min(66vh,620px)] grid-cols-[1.15fr_1fr] grid-rows-[minmax(0,1fr)] gap-3 sm:grid">
        <button type="button" onClick={() => setOpen(0)} className="arch group relative min-h-0 overflow-hidden" aria-label="Open photo 1">
          <div className="h-full w-full transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.03]">
            <PhotoFrame photo={photos[0]} eager sizes="(min-width: 1288px) 680px, 55vw" />
          </div>
        </button>
        <div className="grid min-h-0 grid-cols-2 grid-rows-[repeat(2,minmax(0,1fr))] gap-3">
          {side.map((p, i) => (
            <button
              key={p.src}
              type="button"
              onClick={() => setOpen(i + 1)}
              aria-label={`Open photo ${i + 2}`}
              className={`group relative min-h-0 overflow-hidden rounded-2xl ${i === 1 ? 'rounded-tr-[120px]' : ''}`}
            >
              <div className="h-full w-full transition-transform duration-[1.2s] ease-soft group-hover:scale-[1.05]">
                <PhotoFrame photo={p} eager sizes="(min-width: 1288px) 300px, 22vw" />
              </div>
            </button>
          ))}
        </div>
        <ShowAll count={photos.length} onClick={() => setOpen(0)} className="absolute right-4 bottom-4" />
      </div>
      <ShowAll count={photos.length} onClick={() => setOpen(0)} className="mt-4 sm:hidden" />

      <PhotoViewer title={stay.name} photos={photos} start={open} onClose={() => setOpen(null)} />
    </>
  )
}

function ShowAll({ count, onClick, className }: { count: number; onClick: () => void; className: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border border-navy/15 bg-cream px-5 py-2.5 text-sm font-semibold text-ink shadow-md transition-colors hover:border-navy ${className}`}
    >
      <Grid2x2 className="h-4 w-4" /> Show all {count} photos
    </button>
  )
}
