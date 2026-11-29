import type { Metadata } from 'next'
import Link from 'next/link'
import { Download, Search } from 'lucide-react'
import { btn, Card, inputClass, PageHead, Table, td } from '../../../../components/admin/ui'
import { formatMoney } from '../../../../lib/booking'
import { formatDate, today } from '../../../../lib/dates'
import { isLive } from '../../../../server/reports'
import { readDb } from '../../../../server/store'
import type { Booking } from '../../../../types'

export const metadata: Metadata = { title: 'Guests' }

type Props = { searchParams: Promise<{ q?: string }> }

/** Everyone who has booked, grouped by email (or name when there is no email) */
export default async function GuestsPage({ searchParams }: Props) {
  const { q = '' } = await searchParams
  const db = await readDb()
  const now = today()
  const subscribed = new Set(db.subscribers.filter((s) => !s.unsubscribed).map((s) => s.email))

  const guests = new Map<string, { name: string; email: string; phone: string; bookings: Booking[] }>()
  for (const b of db.bookings) {
    const key = (b.guest.email || `${b.guest.firstName} ${b.guest.lastName}`).toLowerCase()
    const g = guests.get(key) ?? { name: `${b.guest.firstName} ${b.guest.lastName}`, email: b.guest.email, phone: b.guest.phone, bookings: [] }
    g.bookings.push(b)
    if (b.guest.phone) g.phone = b.guest.phone
    guests.set(key, g)
  }

  const needle = q.trim().toLowerCase()
  const rows = [...guests.values()]
    .filter((g) => !needle || [g.name, g.email, g.phone].some((v) => v.toLowerCase().includes(needle)))
    .map((g) => {
      const live = g.bookings.filter(isLive)
      const sorted = [...g.bookings].sort((a, b) => b.checkIn.localeCompare(a.checkIn))
      return {
        ...g,
        stays: live.length,
        spent: live.reduce((n, b) => n + b.total, 0),
        last: sorted[0],
        next: live.filter((b) => b.checkIn >= now).sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0],
      }
    })
    .sort((a, b) => b.last.checkIn.localeCompare(a.last.checkIn))

  return (
    <>
      <PageHead
        title="Guests"
        intro="Everyone who has booked, with their stays and what they have spent."
        actions={
          <a href="/admin/export/guests" className={btn('outline')}>
            <Download className="h-4 w-4" /> Export
          </a>
        }
      />
      <form className="mb-4 flex gap-2" action="/admin/guests">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted" />
          <input name="q" defaultValue={q} placeholder="Search by name, email or phone" className={`${inputClass} pl-10`} />
        </div>
        <button type="submit" className={btn('primary')}>
          Search
        </button>
      </form>
      <Card pad={false}>
        <Table head={['Guest', 'Contact', 'Stays', 'Spent', 'Last stay', 'Next stay']} empty={needle ? 'No guests match that search.' : 'No guests yet.'}>
          {rows.map((g) => (
            <tr key={g.email || g.name} className="hover:bg-surface/60">
              <td className={td}>
                <span className="font-bold text-ink">{g.name}</span>
                {g.email && subscribed.has(g.email.toLowerCase()) && <span className="ml-2 text-xs font-semibold text-ok">subscribed</span>}
              </td>
              <td className={td}>
                {g.email && (
                  <a href={`mailto:${g.email}`} className="block hover:underline">
                    {g.email}
                  </a>
                )}
                <span className="text-muted">{g.phone}</span>
              </td>
              <td className={`${td} tabular-nums`}>{g.stays}</td>
              <td className={`${td} font-semibold tabular-nums`}>{formatMoney(g.spent)}</td>
              <td className={td}>
                <Link href={`/admin/bookings/${g.last.id}`} className="hover:underline">
                  {formatDate(g.last.checkIn)}
                </Link>
              </td>
              <td className={td}>
                {g.next ? (
                  <Link href={`/admin/bookings/${g.next.id}`} className="font-semibold text-ink hover:underline">
                    {formatDate(g.next.checkIn)}
                  </Link>
                ) : (
                  <span className="text-muted">–</span>
                )}
              </td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  )
}
