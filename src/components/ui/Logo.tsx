import Link from 'next/link'
const mark = '/brand/mark-gold.webp'
const wordmarkNavy = '/brand/wordmark-navy.webp'
const wordmarkCream = '/brand/wordmark-cream.webp'
import { site } from '../../content/site'

type Props = {
  /** `light` for navy backgrounds and over photos */
  tone?: 'dark' | 'light'
  className?: string
}

/** The InsightPro lockup: the gold arch mark beside the wordmark, as in the logo guide */
export function Logo({ tone = 'dark', className = '' }: Props) {
  return (
    <Link href="/" aria-label={`${site.name} home`} className={`group inline-flex items-center gap-2.5 ${className}`}>
      <img src={mark} alt="" width={36} height={36} className="h-9 w-9 transition-transform duration-500 ease-soft group-hover:-translate-y-0.5" />
      <img src={tone === 'light' ? wordmarkCream : wordmarkNavy} alt="" width={115} height={24} className="h-[23px] w-auto translate-y-[2px]" />
    </Link>
  )
}
