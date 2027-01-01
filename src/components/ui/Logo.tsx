import Link from 'next/link'
import { site } from '../../content/site'

type Props = {
  /** `light` for navy backgrounds */
  tone?: 'dark' | 'light'
  className?: string
}

/** The InsightPro lockup: the gold arch mark beside the wordmark, as in the logo guide */
export function Logo({ tone = 'dark', className = '' }: Props) {
  return (
    <Link href="/" aria-label={`${site.name} home`} className={`inline-flex shrink-0 items-center gap-2 ${className}`}>
      <img src="/brand/mark-gold.webp" alt="" width={32} height={32} className="h-8 w-8" />
      {/* Both versions are always loaded, so switching (e.g. when the header turns light on scroll) is instant */}
      <span className="grid translate-y-[2px]">
        <img
          src="/brand/wordmark-cream.webp"
          alt=""
          width={100}
          height={21}
          className={`col-start-1 row-start-1 h-[21px] w-auto transition-opacity duration-300 ${tone === 'light' ? 'opacity-100' : 'opacity-0'}`}
        />
        <img
          src="/brand/wordmark-navy.webp"
          alt=""
          width={100}
          height={21}
          className={`col-start-1 row-start-1 h-[21px] w-auto transition-opacity duration-300 ${tone !== 'light' ? 'opacity-100' : 'opacity-0'}`}
        />
      </span>
    </Link>
  )
}
