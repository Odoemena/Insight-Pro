'use client'

import { useMemo, useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { formatMoney, quote } from '../../lib/booking'
import { daysBetween, formatRange } from '../../lib/dates'
import { describePromo, promoDiscount, promoProblem } from '../../lib/promo'
import { createBooking, updateBooking } from '../../server/actions/bookings'
import type { Booking, Promo, Stay } from '../../types'
import { ActionForm, Submit } from './ActionForm'
import { Card, Checkbox, Field, Input, inputClass, NativeSelect, Textarea } from './ui'

type Props = {
  /** With their taken nights, leaving out this booking when editing */
  stays: Stay[]
  promos: Promo[]
  booking?: Booking
  /** Pre-filled from the calendar */
  defaults?: { staySlug?: string; checkIn?: string; checkOut?: string }
}

const SOURCES = [
  { value: 'phone', label: 'Phone / email' },
  { value: 'direct', label: 'Website' },
  { value: 'airbnb', label: 'Airbnb' },
  { value: 'booking.com', label: 'Booking.com' },
  { value: 'other', label: 'Other' },
]

/** Add a booking by hand (phone, email, another platform), or change an existing one */
export function BookingEditor({ stays, promos, booking, defaults }: Props) {
  const [staySlug, setStaySlug] = useState(booking?.staySlug ?? defaults?.staySlug ?? stays[0]?.slug ?? '')
  const [checkIn, setCheckIn] = useState(booking?.checkIn ?? defaults?.checkIn ?? '')
  const [checkOut, setCheckOut] = useState(booking?.checkOut ?? defaults?.checkOut ?? '')
  const [guests, setGuests] = useState(booking?.guests ?? 2)
  const [code, setCode] = useState(booking?.promoCode ?? '')
  const [override, setOverride] = useState(booking?.priceOverridden ? String(booking.total) : '')
  const stay = stays.find((s) => s.slug === staySlug)

  const preview = useMemo(() => {
    if (!stay || !checkIn || !checkOut || daysBetween(checkIn, checkOut) < 1) return null
    const q = quote({ ...stay, booked: [] }, checkIn, checkOut)
    const taken = stay.booked.find((r) => checkIn < r.to && checkOut > r.from)
    const promo = promos.find((p) => p.code === code.trim().toUpperCase())
    const kept = booking && code.trim().toUpperCase() === booking.promoCode
    const promoNote = !code.trim() ? null : !promo ? (kept ? null : 'No promo code with that name') : kept ? null : promoProblem(promo, stay.slug, checkIn, checkOut)
    const discount = promo && !promoNote ? promoDiscount(promo, q.total) : kept ? (booking.discount ?? 0) : 0
    const tooShort = q.nights < stay.pricing.minNights
    return { q, taken, promo, promoNote, discount, tooShort, total: override !== '' ? Number(override) : q.total - discount }
  }, [stay, checkIn, checkOut, code, override, promos, booking])

  return (
    <ActionForm action={booking ? updateBooking : createBooking} className="grid gap-6 xl:grid-cols-[1fr_360px] xl:items-start">
      {booking && <input type="hidden" name="id" value={booking.id} />}
      <div className="space-y-6">
        <Card title="Stay">
          <div className="grid gap-4 sm:grid-cols-2">
            <NativeSelect label="Property" name="staySlug" value={staySlug} onChange={(e) => setStaySlug(e.target.value)} options={stays.map((s) => ({ value: s.slug, label: s.name }))} wrapClass="sm:col-span-2" />
            <Input label="Check-in" name="checkIn" type="date" required value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
            <Input label="Check-out" name="checkOut" type="date" required min={checkIn || undefined} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
            <Input
              label="Guests"
              name="guests"
              type="number"
              min={1}
              max={50}
              required
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
              hint={stay ? `Sleeps up to ${stay.guests}` : undefined}
            />
            <NativeSelect label="Booked through" name="source" defaultValue={booking?.source ?? 'phone'} options={SOURCES} />
            {!booking && (
              <NativeSelect
                label="Status"
                name="status"
                defaultValue="confirmed"
                options={[
                  { value: 'confirmed', label: 'Confirmed' },
                  { value: 'pending', label: 'Pending (not confirmed yet)' },
                  { value: 'checked-in', label: 'Checked in' },
                  { value: 'checked-out', label: 'Checked out' },
                ]}
              />
            )}
          </div>
          {preview?.taken && (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-danger">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> Clashes with another booking or blocked dates ({formatRange(preview.taken.from, preview.taken.to)}).
            </p>
          )}
          {(preview?.tooShort || (stay && guests > stay.guests)) && (
            <div className="mt-4 rounded-xl bg-coral-tint px-3.5 py-3 text-sm text-ink">
              <p className="mb-2 font-semibold">
                {preview?.tooShort && `Shorter than the ${stay!.pricing.minNights}-night minimum. `}
                {stay && guests > stay.guests && `More guests than ${stay.name} sleeps.`}
              </p>
              <Checkbox name="override" label="Override the rules for this booking" />
            </div>
          )}
        </Card>

        <Card title="Guest">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="First name" name="firstName" required defaultValue={booking?.guest.firstName} autoComplete="off" />
            <Input label="Last name" name="lastName" required defaultValue={booking?.guest.lastName} autoComplete="off" />
            <Input label="Email" name="email" type="email" defaultValue={booking?.guest.email} autoComplete="off" />
            <Input label="Phone" name="phone" type="tel" defaultValue={booking?.guest.phone} autoComplete="off" />
            <Input label="Arrival time" name="arrival" defaultValue={booking?.arrival} placeholder="e.g. 5pm – 7pm" />
            <Textarea label="Requests from the guest" name="guestNotes" defaultValue={booking?.guestNotes} wrapClass="sm:col-span-2" />
            <Textarea label="Team notes" name="notes" defaultValue={booking?.notes} hint="Only the team sees these." wrapClass="sm:col-span-2" />
          </div>
        </Card>
      </div>

      <div className="space-y-6 xl:sticky xl:top-8">
        <Card title="Price">
          <div className="space-y-4">
            <Field label="Promo code" hint={preview?.promoNote ?? (preview?.promo ? describePromo(preview.promo) : undefined)}>
              <input name="promoCode" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className={`${inputClass} uppercase`} placeholder="Optional" />
            </Field>
            {preview ? (
              <dl className="space-y-1.5 rounded-xl bg-surface p-4 text-sm">
                {preview.q.lines.map((l) => (
                  <div key={l.rate} className="flex justify-between">
                    <dt>
                      {formatMoney(l.rate)} × {l.count} night{l.count === 1 ? '' : 's'}
                    </dt>
                    <dd className="tabular-nums">{formatMoney(l.rate * l.count)}</dd>
                  </div>
                ))}
                <div className="flex justify-between">
                  <dt>Cleaning</dt>
                  <dd className="tabular-nums">{formatMoney(preview.q.cleaningFee)}</dd>
                </div>
                {preview.discount > 0 && (
                  <div className="flex justify-between text-ok">
                    <dt>Promo {code}</dt>
                    <dd className="tabular-nums">−{formatMoney(preview.discount)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-2 text-base font-bold text-ink">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatMoney(isNaN(preview.total) ? 0 : preview.total)}</dd>
                </div>
                {override !== '' && <p className="text-xs text-muted">Set by hand. The rates would give {formatMoney(preview.q.total - preview.discount)}.</p>}
              </dl>
            ) : (
              <p className="rounded-xl bg-surface p-4 text-sm text-muted">Choose the dates to see the price.</p>
            )}
            <Input
              label="Set the total by hand"
              name="totalOverride"
              type="number"
              min={0}
              step="0.01"
              value={override}
              onChange={(e) => setOverride(e.target.value)}
              placeholder="Leave empty to use the rates"
              hint="For agreed deals or long stays. Replaces the price worked out from the rates."
            />
            {!booking && <Input label="Already paid (£)" name="paid" type="number" min={0} step="0.01" defaultValue="0" />}
          </div>
        </Card>
        <Submit className="w-full">{booking ? 'Save changes' : 'Add booking'}</Submit>
      </div>
    </ActionForm>
  )
}
