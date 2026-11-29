import type { Metadata } from 'next'
import Link from 'next/link'
import { CircleCheck, Lock } from 'lucide-react'
import { Container } from '../../../../components/ui/Container'
import { formatMoney } from '../../../../lib/booking'
import { formatDate } from '../../../../lib/dates'
import { payBalance } from '../../../../server/actions/checkout'
import { readDb } from '../../../../server/store'
import { balanceOf, settleSession, stripeConfigured } from '../../../../server/stripe'

export const metadata: Metadata = { title: 'Pay your balance', robots: { index: false } }

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

/**
 * Linked from the email a guest gets when their balance could not be taken from their card.
 * The secret `t` in the link is what lets them see and pay this booking.
 */
export default async function PayBalancePage({ params, searchParams }: Props) {
  const { id } = await params
  const q = await searchParams
  const token = typeof q.t === 'string' ? q.t : ''
  const sessionId = typeof q.session_id === 'string' ? q.session_id : ''
  const problem = typeof q.problem === 'string' ? q.problem.slice(0, 200) : ''

  // Back from Stripe: record the payment straight away (the webhook does the same, whichever is first)
  if (sessionId.startsWith('cs_') && stripeConfigured()) await settleSession(sessionId).catch(() => undefined)

  const db = await readDb()
  const b = db.bookings.find((x) => x.id === id)
  const valid = Boolean(b && b.payToken && b.payToken === token)
  const owed = b ? balanceOf(b) : 0
  const stayName = b ? (db.stays.find((s) => s.slug === b.staySlug)?.name ?? b.staySlug) : ''

  return (
    <div className="bg-surface pb-16">
      <Container className="pt-10">
        <div className="mx-auto max-w-xl rounded-2xl border border-line bg-white p-8">
          {!valid || !b ? (
            <>
              <h1 className="text-2xl font-extrabold">This link doesn’t work</h1>
              <p className="mt-3 text-text">Please use the link from your most recent email, or contact us and we’ll help.</p>
              <Link href="/contact" className="mt-6 inline-flex h-12 items-center rounded-full bg-coral px-6 font-extrabold text-white">
                Contact us
              </Link>
            </>
          ) : owed <= 0 ? (
            <div className="text-center">
              <CircleCheck className="mx-auto h-12 w-12 text-ok" />
              <h1 className="mt-4 text-2xl font-extrabold">You’re all paid up</h1>
              <p className="mt-3 text-text">
                Thank you, {b.guest.firstName}. Your stay at {stayName} on {formatDate(b.checkIn, 'long')} is paid in full ({b.ref}).
              </p>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-extrabold">Pay your balance</h1>
              <p className="mt-3 text-text">
                Hi {b.guest.firstName}, this is the rest of the payment for your stay at {stayName}.
              </p>
              <dl className="mt-6 space-y-2 rounded-xl bg-surface px-5 py-4 text-sm">
                <Row label="Booking" value={b.ref} />
                <Row label="Dates" value={`${formatDate(b.checkIn, 'medium')} – ${formatDate(b.checkOut, 'medium')}`} />
                <Row label="Already paid" value={formatMoney(b.paid)} />
                <Row label="To pay now" value={formatMoney(owed)} strong />
              </dl>
              {problem && (
                <p role="alert" className="mt-4 rounded-xl border border-coral bg-coral-tint px-4 py-3 text-sm text-ink">
                  {problem}
                </p>
              )}
              <form action={payBalance} className="mt-6">
                <input type="hidden" name="id" value={b.id} />
                <input type="hidden" name="t" value={token} />
                <button className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-coral px-8 text-base font-extrabold text-white transition-colors hover:bg-coral-hover">
                  <Lock className="h-4 w-4" /> Pay {formatMoney(owed)} securely
                </button>
              </form>
              <p className="mt-3 text-center text-sm text-muted">You’ll pay on Stripe’s secure page.</p>
            </>
          )}
        </div>
      </Container>
    </div>
  )
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className={strong ? 'font-extrabold text-ink' : 'font-semibold text-ink'}>{value}</dd>
    </div>
  )
}
