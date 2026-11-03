import { formatMoney, type Quote } from '../../lib/booking'

export function PriceBreakdown({ q, className = '' }: { q: Quote; className?: string }) {
  return (
    <dl className={`space-y-2 text-[0.95rem] ${className}`}>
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
      <div className="flex justify-between gap-4 text-text">
        <dt>Booking fee</dt>
        <dd className="font-semibold text-ok">£0</dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-line pt-3 text-base font-extrabold text-ink">
        <dt>Total (GBP)</dt>
        <dd className="tabular-nums">{formatMoney(q.total)}</dd>
      </div>
    </dl>
  )
}
