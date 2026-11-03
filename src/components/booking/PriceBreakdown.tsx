import { formatMoney, type Quote } from '../../lib/booking'

export function PriceBreakdown({ q, className = '' }: { q: Quote; className?: string }) {
  return (
    <dl className={`space-y-2.5 text-[0.95rem] ${className}`}>
      {q.lines.map((l) => (
        <div key={l.rate} className="flex justify-between gap-4 text-text">
          <dt>
            {formatMoney(l.rate)} × {l.count} {l.count === 1 ? 'night' : 'nights'}
          </dt>
          <dd className="tabular-nums">{formatMoney(l.rate * l.count)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 text-text">
        <dt>Cleaning fee</dt>
        <dd className="tabular-nums">{formatMoney(q.cleaningFee)}</dd>
      </div>
      <div className="flex justify-between gap-4 text-ok">
        <dt>Booking fees</dt>
        <dd>None</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-line pt-3 text-lg font-bold text-ink">
        <dt>Total</dt>
        <dd className="tabular-nums">{formatMoney(q.total)}</dd>
      </div>
    </dl>
  )
}
