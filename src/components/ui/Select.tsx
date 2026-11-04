'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

type Option = { value: string; label: string }

type Props = {
  value: string
  onChange: (value: string) => void
  options: (Option | string)[]
  /** Visible label above the field; leave out when a label sits beside it */
  label?: string
  /** Accessible name when there is no visible label */
  ariaLabel?: string
  id?: string
  size?: 'sm' | 'md'
  className?: string
}

/**
 * A dropdown in the site's own style, replacing the browser's plain select.
 * Keyboard: arrows move, Enter or Space picks, Escape closes, a letter jumps to the next match.
 */
export function Select({ value, onChange, options, label, ariaLabel, id, size = 'md', className = '' }: Props) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
  const autoId = useId()
  const fieldId = id ?? autoId
  const listId = `${fieldId}-list`
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const current = opts.find((o) => o.value === value) ?? opts[0]

  useEffect(() => {
    if (!open) return
    setActive(Math.max(0, opts.findIndex((o) => o.value === value)))
    const onDown = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false)
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const pick = (i: number) => {
    onChange(opts[i].value)
    setOpen(false)
    button.current?.focus()
  }

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') return setOpen(false)
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) return setOpen(true)
      setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (open) pick(active)
      else setOpen(true)
    } else if (e.key === 'Tab') {
      setOpen(false)
    } else if (e.key.length === 1) {
      const from = open ? active : opts.findIndex((o) => o.value === value)
      const next = [...opts.slice(from + 1), ...opts.slice(0, from + 1)].find((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase()))
      if (next) {
        const i = opts.indexOf(next)
        if (open) setActive(i)
        else onChange(next.value)
      }
    }
  }

  const height = size === 'sm' ? 'h-10 text-sm' : 'h-12'

  return (
    <div ref={box} className={`relative ${className}`}>
      {label && (
        <label htmlFor={fieldId} className="mb-1.5 block text-sm font-bold text-ink">
          {label}
        </label>
      )}
      <button
        ref={button}
        id={fieldId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={label ? undefined : ariaLabel}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKey}
        className={`flex w-full items-center justify-between gap-3 rounded-full border bg-white pr-3 pl-5 text-left font-semibold text-ink transition-colors ${height} ${
          open ? 'border-ink ring-1 ring-ink' : 'border-line-strong hover:border-ink'
        }`}
      >
        <span className="truncate">{current?.label}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-labelledby={label ? fieldId : undefined}
          aria-label={label ? undefined : ariaLabel}
          className="absolute right-0 left-0 z-50 mt-2 min-w-max overflow-hidden rounded-2xl border border-line bg-white p-1.5 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.35)]"
        >
          {opts.map((o, i) => {
            const selected = o.value === value
            return (
              <li
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={selected}
                onMouseEnter={() => setActive(i)}
                onClick={() => pick(i)}
                className={`flex cursor-pointer items-center justify-between gap-6 rounded-xl px-4 py-2.5 text-[0.95rem] transition-colors ${
                  i === active ? 'bg-coral-tint text-ink' : 'text-text'
                } ${selected ? 'font-bold text-ink' : ''}`}
              >
                {o.label}
                {selected && <Check className="h-4 w-4 shrink-0 text-coral" strokeWidth={2.5} />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
