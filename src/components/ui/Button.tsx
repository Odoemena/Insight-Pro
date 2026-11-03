import type { ButtonHTMLAttributes, ReactNode } from 'react'
import Link from 'next/link'

/*
 * `book` (gold) is kept for actions that move a guest towards booking, so it is always
 * obvious what to press next. `primary` (navy) is for other main actions.
 */
type Variant = 'book' | 'primary' | 'outline' | 'ghost' | 'white'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  book: 'bg-gold text-navy hover:bg-gold-hover',
  primary: 'bg-navy text-white hover:bg-navy-soft',
  outline: 'border border-line-strong bg-white text-ink hover:border-ink',
  ghost: 'text-ink underline-offset-4 hover:underline',
  white: 'bg-white text-ink hover:bg-surface',
}

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-sm',
  md: 'h-12 px-5 text-[0.95rem]',
  lg: 'h-14 px-7 text-base',
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-bold whitespace-nowrap transition-colors duration-200 disabled:opacity-50'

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
