import { AutoSubmitSelect } from '../../../../components/admin/AutoSubmitSelect'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Download, Plus, Search } from 'lucide-react'
import { Card, FilterTabs, inputClass, LinkButton, PageHead, PaymentBadge, StatusBadge, Table, td, btn } from '../../../../components/admin/ui'
import { formatMoney } from '../../../../lib/booking'
import { formatRange, today } from '../../../../lib/dates'
import { readDb } from '../../../../server/store'
import type { Booking } from '../../../../types'

export const metadata: Metadata = { title: 'Bookings' }

type Props = { searchParams: Promise<{ status?: string; q?: string; stay?: string }> }

const TABS = [
  { value: 'upcoming', label: 'Upcoming', test: (b: Booking, t: string) => b.checkOut > t && !['cancelled', 'no-show'].includes(b.status) },
  { value: 'pending', label: 'Pending', test: (b: Booking) => b.status === 'pending' },
  { value: 'past', label: 'Past', test: (b: Booking, t: string) => b.checkOut <= t && !['cancelled', 'no-show'].includes(b.status) },
  { value: 'cancelled', label: 'Cancelled', test: (b: Booking) => b.status === 'cancelled' || b.status === 'no-show' },
  { value: 'all', label: 'All', test: () => true },
]

const sourceLabel: Record<Booking['source'], string> = { direct: 'Website', phone: 'Phone / email', airbnb: 'Airbnb', 'booking.com': 'Booking.com', other: 'Other' }

export default async function BookingsPage({ searchParams }: Props) {
  const { status = 'upcoming', q = '', stay = '' } = await searchParams
  const db = await readDb()
  const now = today()
  const tab = TABS.find((t) => t.value === status) ?? TABS[0]
  const needle = q.trim().toLowerCase()
  const matchesSearch = (b: Booking) =>
    (!stay || b.staySlug === stay) &&
    (!needle || [b.ref, b.guest.firstName, b.guest.lastName, `${b.guest.firstName} ${b.guest.lastName}`, b.guest.email, b.guest.phone].some((v) => v.toLowerCase().includes(needle)))
  const filtered = db.bookings.filter(matchesSearch)
  const rows = filtered.filter((b) => tab.test(b, now)).sort((a, b) => (tab.value === 'upcoming' || tab.value === 'pending' ? a.checkIn.localeCompare(b.checkIn) : b.checkIn.localeCompare(a.checkIn)))
  const stayName = (slug: string) => db.stays.find((s) => s.slug === slug)?.name ?? slug
  const href = (v: string) => `/admin/bookings?${new URLSearchParams({ status: v, ...(q && { q }), ...(stay && { stay }) })}`

  return (
    <>
      <PageHead
        title="Bookings"
        intro="Every booking from the website, Airbnb, Booking.com and the phone, in one place."
        actions={
          <>
            <a href="/admin/export/bookings" className={btn('outline')}>
              <Download className="h-4 w-4" /> Export
            </a>
            <LinkButton href="/admin/bookings/new">
              <Plus className="h-4 w-4" /> New booking
            </LinkButton>
          </>
        }
      />

      <form className="mb-4 flex flex-wrap gap-2" action="/admin/bookings">
        <input type="hidden" name="status" value={tab.value} />
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search by name, email, phone or reference" className={`${inputClass} pl-10`} />
        </div>
        <AutoSubmitSelect name="stay" defaultValue={stay} className={`${inputClass} w-auto pr-8`} aria-label="Property">
          <option value="">All properties</option>
          {db.stays.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name}
            </option>
          ))}
        </AutoSubmitSelect>
        <button type="submit" className={btn('primary')}>
          Search
        </button>
        {(q || stay) && (
          <Link href={`/admin/bookings?status=${tab.value}`} className={btn('ghost')}>
            Clear
          </Link>
        )}
      </form>

      <FilterTabs items={TABS.map((t) => ({ value: t.value, label: t.label, count: filtered.filter((b) => t.test(b, now)).length }))} current={tab.value} base={href} />

      <Card pad={false}>
        <Table head={['Guest', 'Property', 'Dates', 'Guests', 'Source', 'Status', 'Payment', 'Total']} empty={needle || stay ? 'No bookings match that search.' : 'No bookings here.'}>
          {rows.map((b) => (
            <tr key={b.id} className="hover:bg-surface/60">
              <td className={td}>
                <Link href={`/admin/bookings/${b.id}`} className="font-bold text-ink hover:underline">
                  {b.guest.firstName} {b.guest.lastName}
                </Link>
                <span className="block text-xs text-muted">{b.ref}</span>
              </td>
              <td className={td}>{stayName(b.staySlug)}</td>
              <td className={`${td} whitespace-nowrap`}>{formatRange(b.checkIn, b.checkOut)}</td>
              <td className={`${td} tabular-nums`}>{b.guests}</td>
              <td className={td}>{sourceLabel[b.source]}</td>
              <td className={td}>
                <StatusBadge status={b.status} />
              </td>
              <td className={td}>
                <PaymentBadge payment={b.payment} overdue={Boolean(b.stripe?.balanceProblem)} />
              </td>
              <td className={`${td} font-semibold tabular-nums`}>{formatMoney(b.total)}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  )
}
