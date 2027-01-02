import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarPlus, CircleCheck, Clock, CreditCard, KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { AutoRefresh } from '../../../../../components/booking/AutoRefresh'
import { CheckoutSteps } from '../../../../../components/booking/CheckoutSteps'
import { TrackEvent } from '../../../../../components/layout/SiteAnalytics'
import { Container } from '../../../../../components/ui/Container'
import { site } from '../../../../../content/site'
import { arrivesSoon, formatMoney, freeCancellationUntil, policyOf } from '../../../../../lib/booking'
import { googleCalendarUrl } from '../../../../../lib/calendar'
import { addDays, daysBetween, formatDate, today } from '../../../../../lib/dates'
import { getStay } from '../../../../../server/public'
import { balanceOf, hasSavedCard, settleSession, stripeConfigured } from '../../../../../server/stripe'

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
          {/* Paid: every step done, so "Confirmed" gets its tick too */}
          <CheckoutSteps current={paid ? 4 : 2} />
        </div>
        <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-line bg-white p-8 text-center">
          {paid ? (
            <>
              <TrackEvent name="Booking paid" data={{ apartment: booking.staySlug, nights: daysBetween(booking.checkIn, booking.checkOut), amount: booking.paid }} />
              <CircleCheck className="mx-auto h-12 w-12 text-ok" />
              <h1 className="mt-4 text-3xl font-extrabold">You’re booked</h1>
              <p className="mt-3 text-text">
                Thank you, {booking.guest.firstName}. Your booking reference is <b className="text-ink">{booking.ref}</b>. Please keep it handy.
              </p>
              <dl className="mt-6 space-y-2 rounded-xl bg-surface px-5 py-4 text-left text-sm">
                <Row label="Apartment" value={stay?.name ?? booking.staySlug} />
                <Row label="Dates" value={`${keepTogether(formatDate(booking.checkIn, 'full'))} – ${keepTogether(formatDate(booking.checkOut, 'full'))}`} />
                <Row label="Paid today" value={formatMoney(booking.paid)} />
                {balanceOf(booking) > 0 && <Row label="Balance" value={formatMoney(balanceOf(booking))} />}
              </dl>

              <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm font-bold">
                <a href={googleCalendarUrl(booking, stay)} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-ink hover:bg-surface">
                  <CalendarPlus className="h-4 w-4" /> Google Calendar
                </a>
                <a href={`/book/${slug}/confirmed/calendar?session_id=${encodeURIComponent(sessionId as string)}`} className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-ink hover:bg-surface">
                  <CalendarPlus className="h-4 w-4" /> Apple or Outlook calendar
                </a>
              </div>

              <NextSteps booking={booking} stay={stay} />
            </>
          ) : (
            <>
              <Clock className="mx-auto h-12 w-12 text-coral" />
              <h1 className="mt-4 text-3xl font-extrabold">We’re checking your payment</h1>
              <AutoRefresh
                fallback={
                  <p className="mt-3 text-text">
                    This is taking longer than usual. If you were charged and still see no confirmation, email us at{' '}
                    <a href={`mailto:${site.email}`} className="font-semibold text-ink underline">
                      {site.email}
                    </a>{' '}
                    and we’ll sort it out.
                  </p>
                }
              />
            </>
          )}
          <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-coral px-6 font-extrabold text-white hover:bg-coral-hover">
            Back to the home page
          </Link>
        </div>
      </Container>
    </div>
  )
}

/** What happens between now and arrival: confirmation email, balance, free cancellation, check-in details */
function NextSteps({ booking, stay }: { booking: NonNullable<Awaited<ReturnType<typeof settleSession>>>; stay: Awaited<ReturnType<typeof getStay>> }) {
  const policy = policyOf(stay)
  const balance = balanceOf(booking)
  const balanceDate = addDays(booking.checkIn, -policy.balanceDaysBefore)
  const freeUntil = freeCancellationUntil(booking.checkIn, stay)
  const steps = [
    { icon: Mail, title: 'Confirmation email', body: `On its way to ${booking.guest.email}. Check your spam folder if it hasn’t arrived in a few minutes.` },
    balance > 0 && {
      icon: CreditCard,
      title: `Balance of ${formatMoney(balance)}`,
      body: hasSavedCard(booking)
        ? `Taken automatically from the card you just used on ${formatDate(balanceDate > today() ? balanceDate : today(), 'long')}. We’ll email you a receipt.`
        : `Due by ${formatDate(balanceDate > today() ? balanceDate : today(), 'long')}. We’ll email you a secure link to pay it.`,
    },
    {
      icon: ShieldCheck,
      title: freeUntil ? `Free cancellation until ${formatDate(freeUntil, 'long')}` : 'Cancellation',
      body: freeUntil ? 'Cancel by then for a full refund. Just reply to your confirmation email.' : 'Your stay is now inside the cancellation window. See our cancellation policy for details.',
      link: { href: '/policies/cancellation', label: 'Cancellation policy' },
    },
    {
      icon: KeyRound,
      title: 'Before you arrive',
      body: `${
        booking.arrivalGuideSentAt
          ? `Your arrival guide is in your inbox now, in a separate email: the address, door code, Wi-Fi and parking.`
          : arrivesSoon(booking.checkIn)
            ? `As you’re arriving soon, we’ll email your arrival guide (the address, door code, Wi-Fi and parking) shortly, well before check-in.`
            : `About 3 days before you arrive, on ${formatDate(addDays(booking.checkIn, -3), 'long')}, we’ll email your arrival guide: the address, door code, Wi-Fi and parking.`
      } Check-in is from ${policy.checkInFrom} on ${formatDate(booking.checkIn, 'long')}, check-out by ${policy.checkOutBy}.`,
    },
  ].filter((s) => !!s)

  return (
    <section className="mt-8 text-left">
      <h2 className="text-lg font-extrabold">What happens next</h2>
      <ol className="mt-4 space-y-4">
        {steps.map((s) => (
          <li key={s.title} className="flex gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-ink">
              <s.icon className="h-4 w-4" />
            </span>
            <div className="text-sm">
              <p className="font-bold text-ink">{s.title}</p>
              <p className="mt-0.5 text-text">
                {s.body}
                {'link' in s && s.link && (
                  <>
                    {' '}
                    <Link href={s.link.href} className="font-semibold text-ink underline">
                      {s.link.label}
                    </Link>
                  </>
                )}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Non-breaking spaces, so a date such as "Sun 3 Jan 2027" never splits across two lines */
const keepTogether = (text: string) => text.replace(/ /g, '\u00a0')

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-semibold text-ink">{value}</dd>
    </div>
  )
}
