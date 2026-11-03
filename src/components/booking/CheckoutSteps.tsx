import { Check } from 'lucide-react'

const STEPS = ['Your stay', 'Your details', 'Payment', 'Confirmed']

/** Where the guest is in the booking, so it is always clear what comes next */
export function CheckoutSteps({ current }: { current: number }) {
  return (
    <ol className="flex items-center gap-2 text-sm sm:gap-3" aria-label="Booking steps">
      {STEPS.map((label, i) => {
        const done = i < current
        const here = i === current
        return (
          <li key={label} className="flex items-center gap-2 sm:gap-3" aria-current={here ? 'step' : undefined}>
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                done ? 'bg-ok text-white' : here ? 'bg-navy text-white' : 'border border-line-strong text-muted'
              }`}
            >
              {done ? <Check className="h-4 w-4" /> : i + 1}
            </span>
            <span className={`hidden font-bold sm:inline ${here ? 'text-ink' : 'text-muted'}`}>{label}</span>
            {i < STEPS.length - 1 && <span className="h-px w-6 bg-line-strong sm:w-10" aria-hidden="true" />}
          </li>
        )
      })}
    </ol>
  )
}
