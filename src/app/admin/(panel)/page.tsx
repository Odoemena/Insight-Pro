import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, LogIn, LogOut, Plus } from 'lucide-react'
import { Card, LinkButton, PageHead, PaymentBadge, Stat, StatusBadge, Table, td } from '../../../components/admin/ui'
import { formatMoney } from '../../../lib/booking'
import { formatDate, formatRange, today } from '../../../lib/dates'
import { monthBounds, percent, periodReport, todayLists } from '../../../server/reports'
import { readDb } from '../../../server/store'
import type { Booking } from '../../../types'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function Dashboard() {
  const db = await readDb()
  const now = today()
  const month = monthBounds(0)
  const next = monthBounds(1)
  const report = periodReport(db, month.from, month.to)
  const nextReport = periodReport(db, next.from, next.to)
  const lists = todayLists(db, now)
  const stayName = (slug: string) => db.stays.find((s) => s.slug === slug)?.name ?? slug
  const guest = (b: Booking) => `${b.guest.firstName} ${b.guest.lastName}`
  const pending = db.bookings.filter((b) => b.status === 'pending')
  const newMessages = db.messages.filter((m) => m.status === 'new')
  const owedTotal = lists.owed.reduce((n, b) => n + b.total - b.paid, 0)

  return (
    <>
      <PageHead
        title="Dashboard"
        intro={formatDate(now, 'long')}
        actions={
          <>
            <LinkButton href="/admin/calendar" tone="outline">
              Calendar
            </LinkButton>
            <LinkButton href="/admin/bookings/new">
              <Plus className="h-4 w-4" /> New booking
            </LinkButton>
          </>
        }
      />

      {(pending.length > 0 || newMessages.length > 0 || !db.settings.bookings.accepting) && (
        <div className="mb-6 space-y-2">
          {!db.settings.bookings.accepting && (
            <Link href="/admin/settings" className="flex items-center justify-between gap-4 rounded-2xl bg-ink px-5 py-3.5 text-sm font-semibold text-white">
              Online bookings are paused. Guests can browse but not book. <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          )}
          {pending.length > 0 && (
            <Link href="/admin/bookings?status=pending" className="flex items-center justify-between gap-4 rounded-2xl bg-coral px-5 py-3.5 text-sm font-semibold text-ink">
              {pending.length} booking{pending.length === 1 ? '' : 's'} waiting to be confirmed <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          )}
          {newMessages.length > 0 && (
            <Link href="/admin/messages" className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-white px-5 py-3.5 text-sm font-semibold text-ink">
              {newMessages.length} new message{newMessages.length === 1 ? '' : 's'} from the website <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat tone="ink" label={`Revenue · ${month.label}`} value={formatMoney(report.revenue)} note={`${formatMoney(nextReport.revenue)} on the books for ${next.label}`} />
        <Stat label="Occupancy this month" value={percent(report.occupancy)} note={`${report.nights} nights booked · next month ${percent(nextReport.occupancy)}`} />
        <Stat label="Average nightly rate" value={formatMoney(Math.round(report.adr))} note="Across nights booked this month" />
        <Stat tone="amber" label="Still to collect" value={formatMoney(owedTotal)} note={`On ${lists.owed.length} upcoming booking${lists.owed.length === 1 ? '' : 's'}`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <TodayCard title="Arriving today" icon={<LogIn className="h-4 w-4" />} items={lists.arrivals} empty="No arrivals today" stayName={stayName} guest={guest} />
        <TodayCard title="Leaving today" icon={<LogOut className="h-4 w-4" />} items={lists.departures} empty="No departures today" stayName={stayName} guest={guest} />
        <TodayCard title="Staying now" items={lists.inHouse} empty="Every apartment is empty tonight" stayName={stayName} guest={guest} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Arriving in the next 14 days" actions={<Link href="/admin/bookings" className="text-sm font-bold text-ink hover:underline">All bookings</Link>} pad={false}>
          <Table head={['Guest', 'Property', 'Dates', 'Status', 'Payment']} empty="No arrivals in the next two weeks.">
            {lists.upcoming.map((b) => (
              <tr key={b.id} className="hover:bg-surface/60">
                <td className={td}>
                  <Link href={`/admin/bookings/${b.id}`} className="font-bold text-ink hover:underline">
                    {guest(b)}
                  </Link>
                  <span className="block text-xs text-muted">{b.ref}</span>
                </td>
                <td className={td}>{stayName(b.staySlug)}</td>
                <td className={`${td} whitespace-nowrap`}>{formatRange(b.checkIn, b.checkOut)}</td>
                <td className={td}>
                  <StatusBadge status={b.status} />
                </td>
                <td className={td}>
                  <PaymentBadge payment={b.payment} overdue={Boolean(b.stripe?.balanceProblem)} />
                </td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card title={`By property · ${month.label}`} pad={false}>
          <Table compact head={['Property', 'Nights', 'Occupancy', 'Revenue']}>
            {report.rows.map((r) => (
              <tr key={r.slug}>
                <td className={td}>
                  <Link href={`/admin/properties/${r.slug}`} className="font-semibold text-ink hover:underline">
                    {r.name}
                  </Link>
                  {!r.live && <span className="ml-2 text-xs text-muted">hidden</span>}
                </td>
                <td className={`${td} tabular-nums`}>{r.nights}</td>
                <td className={td}>
                  <div className="flex items-center gap-2">
                    <span className="h-1.5 w-16 overflow-hidden rounded-full bg-surface">
                      <span className="block h-full rounded-full bg-coral" style={{ width: percent(Math.min(1, r.occupancy)) }} />
                    </span>
                    <span className="tabular-nums">{percent(r.occupancy)}</span>
                  </div>
                </td>
                <td className={`${td} font-semibold tabular-nums`}>{formatMoney(r.revenue)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>

      {lists.owed.length > 0 && (
        <Card title="Balances to collect" className="mt-6" pad={false}>
          <Table head={['Guest', 'Property', 'Arrives', 'Total', 'Paid', 'Owed']}>
            {lists.owed.slice(0, 10).map((b) => (
              <tr key={b.id}>
                <td className={td}>
                  <Link href={`/admin/bookings/${b.id}`} className="font-bold text-ink hover:underline">
                    {guest(b)}
                  </Link>
                </td>
                <td className={td}>{stayName(b.staySlug)}</td>
                <td className={td}>{formatDate(b.checkIn, 'medium')}</td>
                <td className={`${td} tabular-nums`}>{formatMoney(b.total)}</td>
                <td className={`${td} tabular-nums`}>{formatMoney(b.paid)}</td>
                <td className={`${td} font-bold text-ink tabular-nums`}>{formatMoney(b.total - b.paid)}</td>
              </tr>
            ))}
          </Table>
        </Card>
      )}
    </>
  )
}

function TodayCard({
  title,
  icon,
  items,
  empty,
  stayName,
  guest,
}: {
  title: string
  icon?: React.ReactNode
  items: Booking[]
  empty: string
  stayName: (slug: string) => string
  guest: (b: Booking) => string
}) {
  return (
    <Card
      title={
        <span className="inline-flex items-center gap-2">
          {icon} {title} <span className="text-muted">{items.length}</span>
        </span>
      }
    >
      {items.length ? (
        <ul className="space-y-3">
          {items.map((b) => (
            <li key={b.id}>
              <Link href={`/admin/bookings/${b.id}`} className="flex items-center justify-between gap-3 hover:underline">
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink">{guest(b)}</span>
                  <span className="block text-xs text-muted">
                    {stayName(b.staySlug)} · {b.guests} guest{b.guests === 1 ? '' : 's'}
                  </span>
                </span>
                <StatusBadge status={b.status} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">{empty}</p>
      )}
    </Card>
  )
}
