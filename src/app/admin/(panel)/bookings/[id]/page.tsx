import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Mail, Phone } from 'lucide-react'
import { ActionForm, Submit } from '../../../../../components/admin/ActionForm'
import { BookingEditor } from '../../../../../components/admin/BookingEditor'
import { Card, Checkbox, formatWhen, Input, PageHead, PaymentBadge, StatusBadge } from '../../../../../components/admin/ui'
import { formatMoney } from '../../../../../lib/booking'
import { addDays, daysBetween, formatDate } from '../../../../../lib/dates'
import { cancelAndRefund, chargeBalanceNow, deleteBooking, recordPayment, sendArrivalGuideNow, setBookingStatus } from '../../../../../server/actions/bookings'
import { ARRIVAL_GUIDE_DAYS, arrivalGuideProblem } from '../../../../../server/jobs'
import { refundable, suggestedRefund } from '../../../../../lib/refund'
import { effectivePolicy, toStay } from '../../../../../server/public'
import { readDb } from '../../../../../server/store'
import { hasSavedCard } from '../../../../../server/stripe'
import type { BookingStatus } from '../../../../../types'

export const metadata: Metadata = { title: 'Booking' }

type Props = { params: Promise<{ id: string }> }

/** The next steps that make sense from each status */
const NEXT: Record<BookingStatus, { status: BookingStatus; label: string; tone: 'primary' | 'outline' | 'danger' }[]> = {
  pending: [
    { status: 'confirmed', label: 'Confirm booking', tone: 'primary' },
    { status: 'cancelled', label: 'Decline / cancel', tone: 'danger' },
  ],
  // Cancelling a confirmed booking is done in “Cancel and refund” below, which also handles the money
  confirmed: [
    { status: 'checked-in', label: 'Check in', tone: 'primary' },
    { status: 'no-show', label: 'No-show', tone: 'outline' },
  ],
  'checked-in': [
    { status: 'checked-out', label: 'Check out', tone: 'primary' },
    { status: 'confirmed', label: 'Undo check-in', tone: 'outline' },
  ],
  'checked-out': [{ status: 'checked-in', label: 'Undo check-out', tone: 'outline' }],
  cancelled: [{ status: 'confirmed', label: 'Restore booking', tone: 'outline' }],
  'no-show': [{ status: 'confirmed', label: 'Restore booking', tone: 'outline' }],
}

export default async function BookingPage({ params }: Props) {
  const { id } = await params
  const db = await readDb()
  const b = db.bookings.find((x) => x.id === id)
  if (!b) notFound()
  const record = db.stays.find((s) => s.slug === b.staySlug)
  const policy = record ? effectivePolicy(db, record) : db.settings.policy
  const owed = Math.max(0, b.total - b.paid)
  const savedCard = hasSavedCard(b) && ['confirmed', 'checked-in'].includes(b.status)
  const nights = daysBetween(b.checkIn, b.checkOut)
  const freeCancelUntil = addDays(b.checkIn, -policy.freeCancellationDays)
  const refund = suggestedRefund(b, record?.pricing.cleaningFee ?? 0, policy.freeCancellationDays)
  const canRefund = refundable(b) > 0
  const cancellable = ['confirmed', 'checked-in', 'no-show'].includes(b.status) || (b.status === 'pending' && b.paid > 0)
  const guideProblem = arrivalGuideProblem(db, b)
  const paidOnline = Boolean(b.stripe?.paymentIntentId)

  return (
    <>
      <PageHead
        title={`${b.guest.firstName} ${b.guest.lastName}`}
        intro={
          <span className="inline-flex flex-wrap items-center gap-2">
            {b.ref} · {record?.name ?? b.staySlug} · <StatusBadge status={b.status} /> <PaymentBadge payment={b.payment} overdue={Boolean(b.stripe?.balanceProblem)} />
          </span>
        }
        back={{ href: '/admin/bookings', label: 'Bookings' }}
      />

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card title="Stay">
          <dl className="space-y-2 text-sm">
            <Row term="Check-in" desc={`${formatDate(b.checkIn, 'long')}, from ${policy.checkInFrom}`} />
            <Row term="Check-out" desc={`${formatDate(b.checkOut, 'long')}, by ${policy.checkOutBy}`} />
            <Row term="Nights" desc={String(nights)} />
            <Row term="Guests" desc={String(b.guests)} />
            {b.arrival && <Row term="Arriving" desc={b.arrival} />}
            <Row term="Free cancellation" desc={`Until ${formatDate(freeCancelUntil, 'medium')}`} />
            {['confirmed', 'checked-in'].includes(b.status) && (
              <Row
                term="Arrival guide"
                desc={b.arrivalGuideSentAt ? `Sent ${formatWhen(b.arrivalGuideSentAt)}` : guideProblem ? <span className="text-danger">Not sent yet</span> : `Sends ${formatDate(addDays(b.checkIn, -ARRIVAL_GUIDE_DAYS), 'medium')}`}
              />
            )}
            {(b.reviewRequestedAt || b.reviewedAt) && <Row term="Review" desc={b.reviewedAt ? `Received ${formatWhen(b.reviewedAt)}` : `Asked ${formatWhen(b.reviewRequestedAt!)}`} />}
          </dl>
          {['confirmed', 'checked-in'].includes(b.status) && (
            <div className="mt-4 border-t border-line pt-4">
              {guideProblem && !b.arrivalGuideSentAt && <p className="mb-2 text-xs text-muted">{guideProblem}</p>}
              {!guideProblem && (
                <ActionForm action={sendArrivalGuideNow} confirm={`Email the arrival guide (with the door code) to ${b.guest.email} now?`}>
                  <input type="hidden" name="id" value={b.id} />
                  <Submit size="sm" tone="outline">
                    {b.arrivalGuideSentAt ? 'Send arrival guide again' : 'Send arrival guide now'}
                  </Submit>
                </ActionForm>
              )}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            {NEXT[b.status].map((n) => (
              <ActionForm key={n.status} action={setBookingStatus} confirm={n.status === 'cancelled' ? 'Cancel this booking? The dates open up for other guests.' : undefined} quiet>
                <input type="hidden" name="id" value={b.id} />
                <input type="hidden" name="status" value={n.status} />
                <Submit tone={n.tone} size="sm">
                  {n.label}
                </Submit>
              </ActionForm>
            ))}
          </div>
        </Card>

        <Card title="Payment">
          <dl className="space-y-2 text-sm">
            {b.discount ? <Row term={`Promo ${b.promoCode}`} desc={`−${formatMoney(b.discount)}`} /> : null}
            {b.priceOverridden && <Row term="Rates would give" desc={formatMoney(b.quotedTotal - (b.discount ?? 0))} />}
            <Row term="Total" desc={<b className="text-ink">{formatMoney(b.total)}</b>} />
            <Row term="Paid" desc={formatMoney(b.paid)} />
            <Row term="Still owed" desc={<b className={owed > 0 ? 'text-danger' : 'text-ok'}>{formatMoney(owed)}</b>} />
            {owed > 0 && b.payment === 'deposit' && <Row term="Balance due" desc={formatDate(addDays(b.checkIn, -policy.balanceDaysBefore), 'medium')} />}
            {b.stripe?.paymentIntentId && <Row term="Paid online" desc={b.stripe.plan === 'deposit' ? 'Deposit, by card' : 'In full, by card'} />}
            {b.refunded ? <Row term="Refunded" desc={formatMoney(b.refunded)} /> : null}
          </dl>
          {owed > 0 && savedCard && (
            <div className="mt-4 space-y-3 border-t border-line pt-4">
              {b.stripe?.balanceProblem ? (
                <p className="rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
                  <b>Balance not taken.</b> {b.stripe.balanceProblem} The guest was emailed a link to pay it.
                </p>
              ) : (
                <p className="text-sm text-text">
                  The guest’s card is saved. The balance is taken from it automatically on {formatDate(addDays(b.checkIn, -policy.balanceDaysBefore), 'medium')}.
                </p>
              )}
              <ActionForm action={chargeBalanceNow} confirm={`Take ${formatMoney(owed)} from the guest’s saved card now?`}>
                <input type="hidden" name="id" value={b.id} />
                <Submit size="sm">Charge balance now · {formatMoney(owed)}</Submit>
              </ActionForm>
            </div>
          )}
          <div className="mt-4 space-y-3 border-t border-line pt-4">
            <ActionForm action={recordPayment} resetOnSuccess className="flex items-end gap-2">
              <input type="hidden" name="id" value={b.id} />
              <input type="hidden" name="kind" value="add" />
              <Input label="Record a payment (£)" name="amount" type="number" min={0.01} step="0.01" required wrapClass="flex-1" />
              <Submit size="md">Add</Submit>
            </ActionForm>
            <div className="flex flex-wrap gap-2">
              {owed > 0 && (
                <ActionForm action={recordPayment} quiet>
                  <input type="hidden" name="id" value={b.id} />
                  <input type="hidden" name="kind" value="full" />
                  <Submit tone="outline" size="sm">
                    Mark paid in full
                  </Submit>
                </ActionForm>
              )}
            </div>
          </div>
        </Card>

        <Card title="Guest">
          <p className="font-bold text-ink">
            {b.guest.firstName} {b.guest.lastName}
          </p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {b.guest.email && (
              <li>
                <a href={`mailto:${b.guest.email}`} className="inline-flex items-center gap-2 hover:underline">
                  <Mail className="h-4 w-4 text-muted" /> {b.guest.email}
                </a>
              </li>
            )}
            {b.guest.phone && (
              <li>
                <a href={`tel:${b.guest.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 hover:underline">
                  <Phone className="h-4 w-4 text-muted" /> {b.guest.phone}
                </a>
              </li>
            )}
          </ul>
          {b.guest.email && (
            <Link href={`/admin/guests?q=${encodeURIComponent(b.guest.email)}`} className="mt-3 inline-block text-sm font-bold text-ink hover:underline">
              Other stays by this guest
            </Link>
          )}
          {b.guestNotes && <p className="mt-4 rounded-xl bg-surface px-3.5 py-2.5 text-sm text-text">“{b.guestNotes}”</p>}
          <p className="mt-4 text-xs text-muted">
            Added {formatWhen(b.createdAt)}
            {b.updatedAt !== b.createdAt && ` · changed ${formatWhen(b.updatedAt)}`}
            {b.cancelledAt && ` · cancelled ${formatWhen(b.cancelledAt)}`}
          </p>
        </Card>
      </div>

      {(cancellable || (b.status === 'cancelled' && canRefund)) && (
        <Card title={b.status === 'cancelled' ? 'Refund' : 'Cancel and refund'} className="mb-6">
          <ActionForm
            action={cancelAndRefund}
            confirm={
              b.status === 'cancelled'
                ? 'Refund this amount?'
                : `Cancel ${b.ref}? The dates open up for other guests${paidOnline ? ', and any refund goes straight back to the guest’s card' : ''}.`
            }
            className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end"
          >
            <input type="hidden" name="id" value={b.id} />
            <div className="space-y-3">
              <p className="text-sm text-text">
                {canRefund ? (
                  <>
                    <b className="text-ink">Suggested refund: {formatMoney(refund.amount)}</b> of {formatMoney(refundable(b))} paid. {refund.reason} Change it if you agreed something
                    different with the guest.
                  </>
                ) : (
                  'Nothing has been paid, so there is nothing to refund.'
                )}
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label="Refund (£)"
                  name="amount"
                  type="number"
                  min={0}
                  max={refundable(b)}
                  step="0.01"
                  defaultValue={canRefund ? refund.amount : 0}
                  readOnly={!canRefund}
                  hint={paidOnline ? 'Goes back to the guest’s card through Stripe, usually within 5 to 10 working days.' : 'Not paid online: pay this back to the guest yourself; it is recorded here.'}
                />
                {b.status !== 'cancelled' && (
                  <div className="sm:pt-7">
                    <Checkbox name="notify" defaultChecked label="Email the guest" hint="Tells them it is cancelled and what is being refunded." />
                  </div>
                )}
              </div>
            </div>
            <Submit tone="danger">{b.status === 'cancelled' ? 'Refund' : 'Cancel booking'}</Submit>
          </ActionForm>
        </Card>
      )}

      <h2 className="mb-4 font-sans text-lg font-bold tracking-normal">Change booking</h2>
      <BookingEditor stays={db.stays.map((s) => toStay(db, s, b.id))} promos={db.promos} booking={b} />

      <div className="mt-10 border-t border-line pt-6">
        <ActionForm action={deleteBooking} confirm="Delete this booking for good? This cannot be undone. Cancelling keeps a record instead.">
          <input type="hidden" name="id" value={b.id} />
          <p className="mb-3 text-sm text-text">Deleting removes the booking completely. To keep a record, cancel it instead.</p>
          <Submit tone="danger">Delete booking</Submit>
        </ActionForm>
      </div>
    </>
  )
}

function Row({ term, desc }: { term: string; desc: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{term}</dt>
      <dd className="text-right text-ink">{desc}</dd>
    </div>
  )
}
