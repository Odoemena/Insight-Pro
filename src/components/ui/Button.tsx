import type { ButtonHTMLAttributes, ReactNode } from 'react'
import Link from 'next/link'

type Variant = 'primary' | 'gold' | 'outline' | 'light' | 'outline-light'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-navy text-cream shadow-[0_10px_24px_-14px_rgb(16_27_55/0.9)] hover:bg-navy-soft',
  gold: 'bg-gold text-navy shadow-[0_10px_24px_-14px_rgb(142_100_40/0.9)] hover:bg-[#dcb072]',
  outline: 'border border-navy/25 text-navy hover:border-navy hover:bg-navy hover:text-cream',
  light: 'bg-cream text-navy hover:bg-white',
  'outline-light': 'border border-cream/50 text-cream hover:bg-cream hover:text-navy',
}

const sizes: Record<Size, string> = {
  sm: 'px-5 py-2.5 text-sm',
  md: 'px-6 py-3 text-[0.95rem]',
  lg: 'px-8 py-4 text-base',
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-all duration-300 ease-soft hover:-translate-y-0.5 disabled:translate-y-0 disabled:opacity-50'

type Common = { children: ReactNode; variant?: Variant; size?: Size; className?: string }

export function ButtonLink({ to, children, variant = 'primary', size = 'md', className = '' }: Common & { to: string }) {
  return (
    <Link href={to} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </Link>
  )
}

export function Button({ children, variant = 'primary', size = 'md', className = '', type = 'button', ...rest }: Common & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  )
}
