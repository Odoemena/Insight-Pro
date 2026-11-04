import type { ButtonHTMLAttributes, ReactNode } from 'react'
import Link from 'next/link'

/*
 * `book` (coral) is kept for actions that move a guest towards booking, so it is always
 * obvious what to press next. `primary` (near-black) is for other main actions.
 */
type Variant = 'book' | 'amber' | 'primary' | 'outline' | 'ghost' | 'white'
type Size = 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  book: 'bg-coral text-white hover:bg-coral-hover',
  /** For dark backgrounds, where the black booking colour would disappear */
  amber: 'bg-amber text-ink hover:bg-amber-hover',
  primary: 'bg-ink text-white hover:bg-ink-soft',
  outline: 'border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-white',
  ghost: 'text-ink underline-offset-4 hover:underline',
  white: 'bg-white text-ink hover:bg-surface',
}

const sizes: Record<Size, string> = {
  sm: 'h-10 px-5 text-sm',
  md: 'h-12 px-6 text-[0.95rem]',
  lg: 'h-14 px-7 text-base',
}

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-colors duration-200 disabled:opacity-50'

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
