import { Minus, Plus } from 'lucide-react'

type Props = {
  value: number
  onChange: (n: number) => void
  max: number
  min?: number
}

export function GuestStepper({ value, onChange, max, min = 1 }: Props) {
  const btn =
    'flex h-10 w-10 items-center justify-center rounded-lg border border-line-strong text-ink transition-colors hover:border-ink disabled:opacity-30 disabled:hover:border-line'
  return (
    <div className="flex items-center justify-between gap-6">
      <div>
        <p className="font-bold text-ink">Guests</p>
        <p className="text-sm text-muted">Adults and children</p>
      </div>
      <div className="flex items-center gap-4">
        <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="One fewer guest">
          <Minus className="h-4 w-4" />
        </button>
        <span className="w-5 text-center text-lg font-bold text-ink tabular-nums" aria-live="polite">
          {value}
        </span>
        <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="One more guest">
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
