'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Minus, Plus } from 'lucide-react'
import { formatMoney } from '../../lib/booking'

export type PriceOption = { slug: string; name: string; nightly: number; cleaning: number; minNights: number; guests: number }

const MAX_NIGHTS = 28

/**
 * "Price it out": pick an apartment and a number of nights to see roughly what a stay costs,
 * from the lowest nightly rate plus cleaning, with no booking fee on top.
 */
export function PriceItOut({ options }: { options: PriceOption[] }) {
  const [pick, setPick] = useState(0)
  const opt = options[pick]
  const [nights, setNights] = useState(Math.max(3, opt?.minNights ?? 1))
  if (!opt) return null
  const n = Math.max(nights, opt.minNights)
  const stay = opt.nightly * n
  const total = stay + opt.cleaning

  return (
    <div className="grid overflow-hidden rounded-[32px] bg-night text-white lg:grid-cols-[1.1fr_0.9fr]">
      <div className="p-7 sm:p-10">
        <p className="tag text-amber">Price it out</p>
        <h3 className="mt-3 font-display text-3xl font-extrabold text-white uppercase sm:text-4xl">What would it cost?</h3>

        <p className="mt-8 text-sm text-white/60">Apartment</p>
        <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Apartment">
          {options.map((o, i) => (
            <button
              key={o.slug}
              type="button"
              role="radio"
              aria-checked={i === pick}
              onClick={() => setPick(i)}
              className={`h-11 rounded-full px-5 text-sm font-semibold transition-colors ${i === pick ? 'bg-amber text-ink' : 'bg-white/10 text-white hover:bg-white/20'}`}
            >
              {o.name}
            </button>
          ))}
        </div>

        <p className="mt-8 text-sm text-white/60">Nights</p>
        <div className="mt-3 flex items-center gap-4">
          <button
            type="button"
            onClick={() => setNights(Math.max(opt.minNights, n - 1))}
            disabled={n <= opt.minNights}
            aria-label="One night fewer"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-30"
          >
            <Minus className="h-5 w-5" />
          </button>
          <input
            type="range"
            min={opt.minNights}
            max={MAX_NIGHTS}
            value={n}
            onChange={(e) => setNights(Number(e.target.value))}
            aria-label="Number of nights"
            className="h-2 flex-1 cursor-pointer accent-amber"
          />
          <button
            type="button"
            onClick={() => setNights(Math.min(MAX_NIGHTS, n + 1))}
            disabled={n >= MAX_NIGHTS}
            aria-label="One night more"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-30"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-3 font-display text-xl font-bold">
          {n} {n === 1 ? 'night' : 'nights'}
          {opt.minNights > 1 && <span className="ml-2 text-sm font-normal text-white/50">(minimum {opt.minNights})</span>}
        </p>
      </div>

      <div className="flex flex-col justify-between gap-8 bg-amber p-7 text-ink sm:p-10">
        <div>
          <p className="tag">From</p>
          <p className="mt-2 font-display text-6xl font-extrabold tabular-nums sm:text-7xl" aria-live="polite">
            {formatMoney(total)}
          </p>
          <dl className="mt-6 space-y-2 border-t border-ink/15 pt-5 text-sm">
            <div className="flex justify-between">
              <dt>
                {formatMoney(opt.nightly)} × {n} {n === 1 ? 'night' : 'nights'}
              </dt>
              <dd className="font-semibold">{formatMoney(stay)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Cleaning, once per stay</dt>
              <dd className="font-semibold">{formatMoney(opt.cleaning)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Booking fee</dt>
              <dd className="font-semibold">£0</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-ink/70">Based on the lowest nightly rate. Weekends and busy dates can cost more; you’ll see the exact total for your dates before paying.</p>
        </div>
        <Link href={`/stays/${opt.slug}`} className="inline-flex h-14 items-center justify-center gap-2 rounded-full bg-ink px-6 font-bold text-white transition-colors hover:bg-ink-soft">
          See real dates for {opt.name} <ArrowRight className="h-4 w-4 text-amber" />
        </Link>
      </div>
    </div>
  )
}
