'use client'

import { useState } from 'react'
import { Grid2x2 } from 'lucide-react'
import type { Stay } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'
import { PhotoCarousel } from './PhotoCarousel'
import { PhotoViewer } from './PhotoViewer'

/** One large photo with four beside it on larger screens; a swipeable carousel on phones */
export function StayGallery({ stay }: { stay: Stay }) {
  const [open, setOpen] = useState<number | null>(null)
  const photos = stay.gallery

  return (
    <>
      <div className="relative -mx-5 sm:hidden">
        <PhotoCarousel photos={photos.slice(0, 8)} sizes="100vw" eager className="aspect-[4/3] w-full" />
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-bold text-ink shadow"
        >
          <Grid2x2 className="h-3.5 w-3.5" /> {photos.length} photos
        </button>
      </div>

      <div className="relative hidden h-[min(60vh,520px)] grid-cols-4 grid-rows-[repeat(2,minmax(0,1fr))] gap-2 overflow-hidden rounded-2xl sm:grid">
        {photos.slice(0, 5).map((p, i) => (
          <button
            key={p.src}
            type="button"
            onClick={() => setOpen(i)}
            aria-label={`Open photo ${i + 1}`}
            className={`group relative min-h-0 overflow-hidden ${i === 0 ? 'col-span-2 row-span-2' : ''}`}
          >
            <PhotoFrame photo={p} eager sizes={i === 0 ? '(min-width: 1288px) 640px, 50vw' : '(min-width: 1288px) 320px, 25vw'} />
            <span className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
          </button>
        ))}
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="absolute right-4 bottom-4 inline-flex items-center gap-2 rounded-lg border border-ink bg-white px-4 py-2 text-sm font-bold text-ink shadow-sm hover:bg-surface"
        >
          <Grid2x2 className="h-4 w-4" /> Show all {photos.length} photos
        </button>
      </div>

      <PhotoViewer title={stay.name} photos={photos} start={open} onClose={() => setOpen(null)} />
    </>
  )
}
