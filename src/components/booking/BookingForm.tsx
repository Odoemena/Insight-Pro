'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Link from 'next/link'
import { CalendarCheck, CalendarDays, Lock, Users } from 'lucide-react'
import { formatMoney, freeCancellationUntil, policyOf, quote, rangeProblem } from '../../lib/booking'
import { formatDate } from '../../lib/dates'
import { searchString } from '../../lib/search'
import { track } from '@vercel/analytics'
import { startCheckout } from '../../server/actions/checkout'
import type { ISODate, Stay } from '../../types'
import { PhotoFrame } from '../ui/PhotoFrame'
import { Select } from '../ui/Select'
import { PriceBreakdown } from './PriceBreakdown'

const schema = z.object({
  firstName: z.string().trim().min(1, 'Please add your first name').max(60),
  lastName: z.string().trim().min(1, 'Please add your last name').max(60),
  email: z.email('Please check your email address').max(200),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s()-]{6,20}$/, 'Please add a phone number we can reach you on'),
  arrival: z.string(),
  message: z.string().trim().max(1000),
  payment: z.enum(['full', 'deposit']),
  terms: z.literal(true, { error: 'Please accept the booking terms to continue' }),
  marketing: z.boolean(),
})

type Values = z.input<typeof schema>

const ARRIVAL = ['Not sure yet', '3pm – 5pm', '5pm – 7pm', '7pm – 9pm', 'After 9pm']

type Props = { stay: Stay; checkIn: ISODate; checkOut: ISODate; guests: number }

export function BookingForm({ stay, checkIn, checkOut, guests }: Props) {
  const problem = rangeProblem(stay, checkIn, checkOut)
  const q = quote(stay, checkIn, checkOut)
  const freeUntil = freeCancellationUntil(checkIn, stay)
  const [failure, setFailure] = useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', arrival: ARRIVAL[0], message: '', payment: 'full', terms: false as unknown as true, marketing: false },
  })
  const payment = watch('payment')
  const payNow = payment === 'deposit' && q.depositAllowed ? q.deposit : q.total

  const onSubmit = handleSubmit(async ({ terms: _terms, ...v }) => {
    setFailure(null)
    // Holds the dates, then sends the guest to Stripe's payment page
    const res = await startCheckout({ ...v, staySlug: stay.slug, checkIn, checkOut, guests }).catch(() => ({ error: 'Something went wrong. Nothing has been charged; please try again.' }))
    if ('url' in res) {
      track('Checkout started', { apartment: stay.slug, nights: q.nights, payment })
      window.location.assign(res.url)
    }
    else setFailure(res.error)
  })

  const field = 'h-12 w-full rounded-2xl border border-line-strong bg-white px-4 text-ink outline-none transition-colors placeholder:text-muted focus:border-ink focus:ring-1 focus:ring-ink'
  const label = 'mb-1.5 block text-sm font-bold text-ink'
  const err = (m?: string) => m && <p className="mt-1.5 text-sm text-danger">{m}</p>

  const editLink = `/stays/${stay.slug}${searchString({ checkIn, checkOut, guests })}#availability`

  if (problem) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8 text-center">
        <p className="text-xl font-extrabold text-ink">Those dates do not work</p>
        <p className="mt-3 text-text">{problem}</p>
        <Link href={editLink} className="mt-6 inline-flex h-12 items-center rounded-full bg-coral px-6 font-extrabold text-white">
          Choose other dates
        </Link>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_400px] lg:items-start">
      <div className="space-y-6">
        <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">Who is staying?</h2>
          <p className="mt-2 text-text">We use these to confirm your booking and send your check-in details.</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className={label}>
                First name
              </label>
              <input id="firstName" {...register('firstName')} autoComplete="given-name" className={field} />
              {err(errors.firstName?.message)}
            </div>
            <div>
              <label htmlFor="lastName" className={label}>
                Last name
              </label>
              <input id="lastName" {...register('lastName')} autoComplete="family-name" className={field} />
              {err(errors.lastName?.message)}
            </div>
            <div>
              <label htmlFor="email" className={label}>
                Email
              </label>
              <input id="email" type="email" {...register('email')} autoComplete="email" className={field} />
              {err(errors.email?.message)}
            </div>
            <div>
              <label htmlFor="phone" className={label}>
                Mobile number
              </label>
              <input id="phone" type="tel" {...register('phone')} autoComplete="tel" placeholder="07…" className={field} />
              {err(errors.phone?.message)}
            </div>
            <div>
              <Controller
                control={control}
                name="arrival"
                render={({ field: f }) => <Select id="arrival" label="Roughly when will you arrive?" value={f.value} onChange={f.onChange} options={ARRIVAL} />}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className={label}>
                Anything we should know? <span className="font-normal text-muted">(optional)</span>
              </label>
              <textarea id="message" rows={3} {...register('message')} placeholder="Early check-in, travel cot, a pet coming along…" className={`${field} h-auto py-3`} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h2 className="text-xl font-extrabold">How would you like to pay?</h2>
          <div className="mt-6 grid gap-4">
            <PayOption value="full" register={register} checked={payment === 'full'} title="Pay in full" amount={formatMoney(q.total)} note="Nothing more to pay." />
            {q.depositAllowed ? (
              <PayOption
                value="deposit"
                register={register}
                checked={payment === 'deposit'}
                title={`Pay a ${Math.round(policyOf(stay).depositShare * 100)}% deposit`}
                amount={formatMoney(q.deposit)}
                note={`The balance of ${formatMoney(q.total - q.deposit)} is taken automatically on ${formatDate(q.balanceDue, 'long')}.`}
              />
            ) : (
              <p className="rounded-xl bg-surface px-4 py-3 text-sm text-text">
                As your stay is less than {policyOf(stay).balanceDaysBefore} days away, it is paid in full when you book.
              </p>
            )}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <label className="flex items-start gap-3 leading-relaxed text-text">
            <input type="checkbox" {...register('terms')} className="mt-1 h-4 w-4 shrink-0 accent-coral" />
            <span>
              I agree to the{' '}
              <Link href="/policies/terms" target="_blank" className="font-semibold text-ink underline underline-offset-2">
                booking terms
              </Link>
              ,{' '}
              <Link href="/policies/cancellation" target="_blank" className="font-semibold text-ink underline underline-offset-2">
                cancellation policy
              </Link>{' '}
              and{' '}
              <Link href="/policies/house-rules" target="_blank" className="font-semibold text-ink underline underline-offset-2">
                house rules
              </Link>
              .
            </span>
          </label>
          {err(errors.terms?.message)}
          <label className="flex items-start gap-3 leading-relaxed text-text">
            <input type="checkbox" {...register('marketing')} className="mt-1 h-4 w-4 shrink-0 accent-coral" />
            <span>Email me occasional offers and news (optional, unsubscribe any time).</span>
          </label>
        </section>

        <div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-coral px-8 text-base font-extrabold text-white transition-colors hover:bg-coral-hover disabled:opacity-60"
          >
            <Lock className="h-4 w-4" /> Continue to secure payment · {formatMoney(payNow)}
          </button>
          <p className="mt-3 text-center text-sm text-muted">Next you pay on Stripe’s secure page. Your dates are held for you while you pay.</p>
          {failure && (
            <p role="alert" className="mt-4 rounded-xl border border-coral bg-coral-tint px-4 py-3 text-sm text-ink">
              {failure}
            </p>
          )}
        </div>
      </div>

      {/* Phones: the summary (photo, dates, price) comes first, above the form; wide screens: on the right */}
      <aside className="order-first lg:order-none">
        <div className="rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-[88px]">
          <div className="flex gap-4">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl">
              <PhotoFrame photo={stay.cover} sizes="96px" />
            </div>
            <div>
              <p className="text-lg font-extrabold text-ink">{stay.name}</p>
              <p className="text-sm text-muted">{stay.tagline}</p>
            </div>
          </div>
          <dl className="mt-6 space-y-3 border-y border-line py-5 text-sm">
            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 h-4 w-4 text-coral" />
              <div>
                <dt className="sr-only">Dates</dt>
                <dd className="font-semibold text-ink">
                  {formatDate(checkIn, 'medium')} – {formatDate(checkOut, 'medium')}
                </dd>
                <dd className="text-muted">
                  {q.nights} nights · check-in from {policyOf(stay).checkInFrom}
                </dd>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Users className="h-4 w-4 text-coral" />
              <dt className="sr-only">Guests</dt>
              <dd className="font-semibold text-ink">
                {guests} {guests === 1 ? 'guest' : 'guests'}
              </dd>
            </div>
            <Link href={editLink} className="inline-block font-bold text-ink underline underline-offset-4">
              Change dates or guests
            </Link>
          </dl>
          {freeUntil && (
            <p className="mt-4 flex items-start gap-2 rounded-lg bg-ok-tint px-3 py-2.5 text-sm text-ok">
              <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <b>Free cancellation</b> until {formatDate(freeUntil, 'medium')}
              </span>
            </p>
          )}
          <PriceBreakdown q={q} className="mt-5" />
          {payment === 'deposit' && q.depositAllowed && (
            <div className="mt-4 space-y-1.5 rounded-xl bg-surface px-4 py-3 text-sm">
              <p className="flex justify-between font-semibold text-ink">
                <span>Due today</span> <span>{formatMoney(q.deposit)}</span>
              </p>
              <p className="flex justify-between text-text">
                <span>Due {formatDate(q.balanceDue)}</span> <span>{formatMoney(q.total - q.deposit)}</span>
              </p>
            </div>
          )}
        </div>
      </aside>
    </form>
  )
}

function PayOption({
  value,
  register,
  checked,
  title,
  amount,
  note,
}: {
  value: 'full' | 'deposit'
  register: ReturnType<typeof useForm<Values>>['register']
  checked: boolean
  title: string
  amount: string
  note: string
}) {
  return (
    <label className={`flex items-start gap-4 rounded-xl border bg-white px-4 py-4 transition-colors ${checked ? 'border-ink ring-1 ring-ink' : 'border-line-strong hover:border-ink'}`}>
      <input type="radio" value={value} {...register('payment')} className="mt-1.5 h-4 w-4 accent-coral" />
      <span className="flex-1">
        <span className="flex justify-between gap-4 font-semibold text-ink">
          {title} <span className="tabular-nums">{amount}</span>
        </span>
        <span className="mt-1 block text-sm text-muted">{note}</span>
      </span>
    </label>
  )
}
