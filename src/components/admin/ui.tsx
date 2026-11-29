import type { ReactNode } from 'react'
import Link from 'next/link'
import type { BookingStatus, PaymentStatus } from '../../types'

/*
 * Building blocks for the admin pages. Plain components with no state, so they work in both
 * server and client components.
 */

export function PageHead({ title, intro, actions, back }: { title: string; intro?: ReactNode; actions?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-block text-sm font-semibold text-muted hover:text-ink">
            ← {back.label}
          </Link>
        )}
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {intro && <p className="mt-1 max-w-2xl text-text">{intro}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Card({ title, actions, children, className = '', pad = true }: { title?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`min-w-0 rounded-2xl border border-line bg-white ${className}`}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          {title && <h2 className="font-sans text-base font-bold tracking-normal">{title}</h2>}
          {actions}
        </header>
      )}
      <div className={pad ? 'p-5' : ''}>{children}</div>
    </section>
  )
}

export function Stat({ label, value, note, tone = 'white' }: { label: string; value: ReactNode; note?: ReactNode; tone?: 'white' | 'amber' | 'ink' }) {
  const tones = { white: 'bg-white border border-line', amber: 'bg-coral', ink: 'bg-ink text-white' }
  return (
    <div className={`rounded-2xl p-5 ${tones[tone]}`}>
      <p className={`text-sm font-semibold ${tone === 'ink' ? 'text-white/70' : tone === 'amber' ? 'text-ink/75' : 'text-muted'}`}>{label}</p>
      <p className={`mt-2 font-display text-2xl font-extrabold break-words 2xl:text-3xl ${tone === 'ink' ? 'text-white' : 'text-ink'}`}>{value}</p>
      {note && <p className={`mt-1 text-sm ${tone === 'ink' ? 'text-white/70' : 'text-text'}`}>{note}</p>}
    </div>
  )
}

const badgeTones = {
  grey: 'bg-surface text-text',
  green: 'bg-ok-tint text-ok',
  amber: 'bg-coral-tint text-ink',
  red: 'bg-red-50 text-danger',
  ink: 'bg-ink text-white',
  blue: 'bg-sky-50 text-sky-800',
} as const

export type BadgeTone = keyof typeof badgeTones

export function Badge({ children, tone = 'grey' }: { children: ReactNode; tone?: BadgeTone }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ${badgeTones[tone]}`}>{children}</span>
}

export const bookingStatusLabel: Record<BookingStatus, [string, BadgeTone]> = {
  pending: ['Pending', 'amber'],
  confirmed: ['Confirmed', 'green'],
  'checked-in': ['Checked in', 'blue'],
  'checked-out': ['Checked out', 'grey'],
  cancelled: ['Cancelled', 'red'],
  'no-show': ['No-show', 'red'],
}

export const paymentLabel: Record<PaymentStatus, [string, BadgeTone]> = {
  unpaid: ['Unpaid', 'red'],
  deposit: ['Deposit paid', 'amber'],
  paid: ['Paid', 'green'],
  refunded: ['Refunded', 'grey'],
}

export const StatusBadge = ({ status }: { status: BookingStatus }) => <Badge tone={bookingStatusLabel[status][1]}>{bookingStatusLabel[status][0]}</Badge>
/** `overdue`: the balance could not be taken from the saved card, so the guest has been sent a link */
export const PaymentBadge = ({ payment, overdue }: { payment: PaymentStatus; overdue?: boolean }) =>
  overdue && payment !== 'paid' && payment !== 'refunded' ? <Badge tone="red">Balance overdue</Badge> : <Badge tone={paymentLabel[payment][1]}>{paymentLabel[payment][0]}</Badge>

/* ---------- Tables ---------- */

export function Table({ head, children, empty, compact }: { head: ReactNode[]; children: ReactNode; empty?: ReactNode; /** Fit narrow columns instead of scrolling sideways */ compact?: boolean }) {
  const rows = Array.isArray(children) ? children.flat().filter(Boolean) : children ? [children] : []
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left text-sm ${compact ? "" : "min-w-[640px]"}`}>
        <thead>
          <tr className="border-b border-line text-xs font-bold tracking-wide text-muted uppercase">
            {head.map((h, i) => (
              <th key={i} className="px-4 py-3 whitespace-nowrap first:pl-5 last:pr-5">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {rows.length === 0 && <p className="px-5 py-10 text-center text-muted">{empty ?? 'Nothing here yet.'}</p>}
    </div>
  )
}

export const td = 'px-4 py-3 align-middle first:pl-5 last:pr-5'

/* ---------- Form fields (uncontrolled, for server-action forms) ---------- */

export const inputClass =
  'h-11 w-full rounded-xl border border-line-strong bg-white px-3.5 text-ink outline-none transition-colors placeholder:text-muted focus:border-ink focus:ring-1 focus:ring-ink disabled:bg-surface'

export function Field({ label, hint, children, className = '' }: { label: string; hint?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block text-sm font-bold text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  )
}

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: ReactNode; wrapClass?: string }

export function Input({ label, hint, wrapClass, className = '', ...rest }: InputProps) {
  return (
    <Field label={label} hint={hint} className={wrapClass}>
      <input className={`${inputClass} ${className}`} {...rest} />
    </Field>
  )
}

export function Textarea({ label, hint, wrapClass, className = '', ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: ReactNode; wrapClass?: string }) {
  return (
    <Field label={label} hint={hint} className={wrapClass}>
      <textarea className={`${inputClass} h-auto py-2.5 ${className}`} rows={3} {...rest} />
    </Field>
  )
}

export function NativeSelect({
  label,
  options,
  hint,
  wrapClass,
  className = '',
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; options: (string | { value: string; label: string })[]; hint?: ReactNode; wrapClass?: string }) {
  return (
    <Field label={label} hint={hint} className={wrapClass}>
      <select className={`${inputClass} pr-8 ${className}`} {...rest}>
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o
          return (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          )
        })}
      </select>
    </Field>
  )
}

export function Checkbox({ label, hint, ...rest }: React.InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; hint?: ReactNode }) {
  return (
    <label className="flex items-start gap-3">
      <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-ink" {...rest} />
      <span>
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
    </label>
  )
}

/* ---------- Buttons ---------- */

const btnBase = 'inline-flex items-center justify-center gap-2 rounded-full font-bold whitespace-nowrap transition-colors disabled:opacity-50'
const btnTones = {
  primary: 'bg-ink text-white hover:bg-ink-soft',
  amber: 'bg-coral text-ink hover:bg-coral-hover',
  outline: 'border border-line-strong bg-white text-ink hover:border-ink',
  danger: 'border border-red-200 bg-white text-danger hover:bg-red-50',
  ghost: 'text-ink hover:bg-surface',
}
const btnSizes = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-5 text-sm' }

export type BtnTone = keyof typeof btnTones

export const btn = (tone: BtnTone = 'primary', size: 'sm' | 'md' = 'md') => `${btnBase} ${btnTones[tone]} ${btnSizes[size]}`

export function LinkButton({ href, children, tone = 'primary', size = 'md' }: { href: string; children: ReactNode; tone?: BtnTone; size?: 'sm' | 'md' }) {
  return (
    <Link href={href} className={btn(tone, size)}>
      {children}
    </Link>
  )
}

/** Filter tabs that set a query value, e.g. ?status=pending */
export function FilterTabs({ items, current, base }: { items: { value: string; label: string; count?: number }[]; current: string; base: (value: string) => string }) {
  return (
    <nav className="no-scrollbar -mx-1 mb-4 flex gap-1 overflow-x-auto px-1">
      {items.map((t) => (
        <Link
          key={t.value}
          href={base(t.value)}
          className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-4 text-sm font-bold ${current === t.value ? 'bg-ink text-white' : 'bg-white text-text hover:text-ink'}`}
        >
          {t.label}
          {t.count !== undefined && <span className={current === t.value ? 'text-white/60' : 'text-muted'}>{t.count}</span>}
        </Link>
      ))}
    </nav>
  )
}

export const formatWhen = (iso: string) =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
