import { Star } from 'lucide-react'

type Props = {
  /** Rating out of 5, e.g. 4.41 */
  score: number
  /** Tailwind size for each star, e.g. 'h-5 w-5' */
  size?: string
  /** Colour of the unfilled part: light grey on pale backgrounds, faint white on dark ones */
  empty?: 'light' | 'dark'
  className?: string
}

/** Five stars filled to the exact rating, so 4.4 shows four full stars and 40% of the fifth */
export function Stars({ score, size = 'h-5 w-5', empty = 'light', className = '' }: Props) {
  const emptyColour = empty === 'dark' ? 'fill-white/20 text-white/20' : 'fill-line-strong text-line-strong'
  return (
    <span className={`inline-flex gap-0.5 ${className}`} role="img" aria-label={`Rated ${score.toFixed(1)} out of 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, score - i))
        return (
          <span key={i} className={`relative inline-block shrink-0 ${size}`}>
            <Star className={`absolute inset-0 h-full w-full ${emptyColour}`} strokeWidth={1.5} />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`h-full ${size} fill-gold text-gold`} strokeWidth={1.5} />
            </span>
          </span>
        )
      })}
    </span>
  )
}
