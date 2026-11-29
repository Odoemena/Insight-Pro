import type { Metadata } from 'next'
import Link from 'next/link'
import { CircleCheck, Clock } from 'lucide-react'
import { CheckoutSteps } from '../../../../../components/booking/CheckoutSteps'
import { Container } from '../../../../../components/ui/Container'
import { formatMoney } from '../../../../../lib/booking'
import { formatDate } from '../../../../../lib/dates'
import { getStay } from '../../../../../server/public'
import { settleSession, stripeConfigured } from '../../../../../server/stripe'

export const metadata: Metadata = { title: 'Booking confirmed', robots: { index: false } }

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function ConfirmedPage({ params, searchParams }: Props) {
  const { slug } = await params
  const sessionId = (await searchParams).session_id
  // Checked with Stripe directly, so this works even before (or without) the webhook
  const booking =
    typeof sessionId === 'string' && sessionId.startsWith('cs_') && stripeConfigured() ? await settleSession(sessionId).catch(() => undefined) : undefined
  const stay = await getStay(slug)
  const paid = booking && booking.paid > 0

  return (
    <div className="bg-surface pb-16">
      <Container className="pt-6">
        <div className="flex justify-end">
          <CheckoutSteps current={paid ? 3 : 2} />
        </div>
        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-line bg-white p-8 text-center">
          {paid ? (
            <>
              <CircleCheck className="mx-auto h-12 w-12 text-ok" />
              <h1 className="mt-4 text-3xl font-extrabold">You’re booked</h1>
              <p className="mt-3 text-text">
                Thank you, {booking.guest.firstName}. Your booking reference is <b className="text-ink">{booking.ref}</b>. Please keep it handy; we’ll be in touch at{' '}
                {booking.guest.email}.
              </p>
              <dl className="mt-6 space-y-2 rounded-xl bg-surface px-5 py-4 text-left text-sm">
                <Row label="Apartment" value={stay?.name ?? booking.staySlug} />
                <Row label="Dates" value={`${formatDate(booking.checkIn, 'medium')} – ${formatDate(booking.checkOut, 'medium')}`} />
                <Row label="Paid today" value={formatMoney(booking.paid)} />
                {booking.paid < booking.total && <Row label="Balance" value={formatMoney(booking.total - booking.paid)} />}
              </dl>
            </>
          ) : (
            <>
              <Clock className="mx-auto h-12 w-12 text-coral" />
              <h1 className="mt-4 text-3xl font-extrabold">We’re checking your payment</h1>
              <p className="mt-3 text-text">This can take a moment. Refresh the page shortly, or contact us if you were charged and see no confirmation.</p>
            </>
          )}
          <Link href="/" className="mt-6 inline-flex h-12 items-center rounded-full bg-coral px-6 font-extrabold text-white">
            Back to the home page
          </Link>
        </div>
      </Container>
    </div>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  )
}
