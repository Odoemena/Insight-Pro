import type { Photo } from '../../types'

type Props = {
  photo: Photo
  className?: string
  /** Load immediately and with high priority (use for the main above-the-fold image) */
  eager?: boolean
  /**
   * How wide the photo shows on screen, e.g. '(min-width: 768px) 50vw, 100vw'.
   * The browser uses it to download the smallest file that still looks sharp.
   */
  sizes?: string
  /** `contain` shows the whole photo (viewer); `cover` fills and crops (default) */
  fit?: 'cover' | 'contain'
}

/** A photo filling its box; until it arrives the box shows a soft sand tone. */
export function PhotoFrame({ photo, className = '', eager = false, sizes = '100vw', fit = 'cover' }: Props) {
  return (
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes={sizes}
      width={photo.width}
      height={photo.height}
      alt={photo.alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
      className={`h-full w-full bg-surface ${fit === 'contain' ? 'object-contain' : 'object-cover'} ${className}`}
    />
  )
}
