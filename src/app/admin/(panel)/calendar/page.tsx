import type { Metadata } from 'next'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { ActionForm, Submit } from '../../../../components/admin/ActionForm'
import { Card, Input, NativeSelect, PageHead, Table, td, btn } from '../../../../components/admin/ui'
import { addDays, daysBetween, formatDate, formatRange, fromISO, isISODate, today } from '../../../../lib/dates'
import { addBlock, removeBlock } from '../../../../server/actions/manage'
import { holdsDates } from '../../../../server/public'
import { readDb } from '../../../../server/store'
import type { BookingStatus } from '../../../../types'

export const metadata: Metadata = { title: 'Calendar' }

type Props = { searchParams: Promise<{ from?: string }> }

const DAYS = 28
const COL = 40

const barTone: Partial<Record<BookingStatus, string>> = {
  pending: 'bg-amber text-ink',
  confirmed: 'bg-ink text-white',
  'checked-in': 'bg-sky-700 text-white',
  'checked-out': 'bg-line-strong text-ink',
}

/** Monday of the week containing this date */
const weekStart = (iso: string) => addDays(iso, -((fromISO(iso).getDay() + 6) % 7))

export default async function CalendarPage({ searchParams }: Props) {
  const { from: fromParam } = await searchParams
  const now = today()
  const from = isISODate(fromParam) ? fromParam : weekStart(now)
  const to = addDays(from, DAYS)
  const days = Array.from({ length: DAYS }, (_, i) => addDays(from, i))
  const db = await readDb()

  const place = (start: string, end: string) => {
    const a = Math.max(0, daysBetween(from, start))
    const b = Math.min(DAYS, daysBetween(from, end))
    return b > a ? { gridColumn: `${a + 1} / ${b + 1}` } : null
  }

  const upcomingBlocks = db.blocks.filter((b) => b.to > now).sort((a, b) => a.from.localeCompare(b.from))
  const stayName = (slug: string) => db.stays.find((s) => s.slug === slug)?.name ?? slug

  return (
    <>
      <PageHead
        title="Calendar"
        intro="Bookings and blocked dates for every property. Click a free night to add a booking."
        actions={
          <div className="flex items-center gap-1">
            <Link href={`/admin/calendar?from=${addDays(from, -14)}`} className={btn('outline')} aria-label="Two weeks earlier">
              <ChevronLeft className="h-4 w-4" />
            </Link>
            <Link href="/admin/calendar" className={btn('outline')}>
              Today
            </Link>
            <Link href={`/admin/calendar?from=${addDays(from, 14)}`} className={btn('outline')} aria-label="Two weeks later">
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        }
      />

      <Card pad={false} title={`${formatDate(from, 'medium')} – ${formatDate(addDays(to, -1), 'medium')}`}>
        <div className="overflow-x-auto">
          <div style={{ minWidth: 180 + DAYS * COL }}>
            {/* Day headings */}
            <div className="flex border-b border-line">
              <div className="w-[180px] shrink-0" />
              <div className="grid flex-1" style={{ gridTemplateColumns: `repeat(${DAYS}, minmax(${COL}px, 1fr))` }}>
                {days.map((d) => {
                  const date = fromISO(d)
                  const weekend = date.getDay() === 0 || date.getDay() === 6
                  return (
                    <div key={d} className={`py-2 text-center text-xs ${weekend ? 'bg-surface' : ''} ${d === now ? 'font-extrabold text-ink' : 'text-muted'}`}>
                      <span className="block">{date.toLocaleDateString('en-GB', { weekday: 'narrow' })}</span>
                      <span className={`mx-auto mt-0.5 flex h-6 w-6 items-center justify-center rounded-full ${d === now ? 'bg-amber' : ''}`}>{date.getDate()}</span>
                      {(date.getDate() === 1 || d === from) && <span className="block text-[10px] font-bold uppercase">{date.toLocaleDateString('en-GB', { month: 'short' })}</span>}
                    </div>
                  )
                })}
              </div>
            </div>

            {db.stays.map((s) => {
              const bookings = db.bookings.filter((b) => b.staySlug === s.slug && holdsDates(b) && b.checkIn < to && b.checkOut > from)
              // Blocked dates, plus nights booked on Airbnb (from the property's calendar sync)
              const blocks = [
                ...db.blocks.filter((b) => b.staySlug === s.slug).map((b) => ({ id: b.id, from: b.from, to: b.to, reason: b.reason })),
                ...(s.calendarSync?.ranges ?? []).map((r) => ({ id: `airbnb-${r.from}`, from: r.from, to: r.to, reason: 'Booked on Airbnb' })),
              ].filter((b) => b.from < to && b.to > from)
              return (
                <div key={s.slug} className="flex border-b border-line last:border-0">
                  <div className="flex w-[180px] shrink-0 items-center px-4 py-3">
                    <Link href={`/admin/properties/${s.slug}`} className="truncate text-sm font-bold text-ink hover:underline">
                      {s.name}
                    </Link>
                    {s.status === 'hidden' && <span className="ml-2 text-xs text-muted">hidden</span>}
                  </div>
                  <div className="relative grid flex-1" style={{ gridTemplateColumns: `repeat(${DAYS}, minmax(${COL}px, 1fr))` }}>
                    {/* Free nights: click to start a booking */}
                    {days.map((d, i) => {
                      const weekend = [0, 6].includes(fromISO(d).getDay())
                      return (
                        <Link
                          key={d}
                          href={`/admin/bookings/new?stay=${s.slug}&checkIn=${d}&checkOut=${addDays(d, s.pricing.minNights)}`}
                          title={`Add a booking from ${formatDate(d, 'medium')}`}
                          className={`h-14 border-l border-line/60 hover:bg-amber-tint ${weekend ? 'bg-surface/70' : ''}`}
                          style={{ gridColumn: i + 1, gridRow: 1 }}
                        />
                      )
                    })}
                    {blocks.map((b) => {
                      const pos = place(b.from, b.to)
                      return (
                        pos && (
                          <div
                            key={b.id}
                            title={`${b.reason}: ${formatRange(b.from, b.to)}`}
                            className="pointer-events-none z-10 my-2.5 flex items-center overflow-hidden rounded-lg border border-line-strong bg-[repeating-linear-gradient(135deg,#e8e8e4_0_6px,#f3f3f1_6px_12px)] px-2 text-xs font-semibold whitespace-nowrap text-text"
                            style={{ ...pos, gridRow: 1 }}
                          >
                            {b.reason}
                          </div>
                        )
                      )
                    })}
                    {bookings.map((b) => {
                      const pos = place(b.checkIn, b.checkOut)
                      return (
                        pos && (
                          <Link
                            key={b.id}
                            href={`/admin/bookings/${b.id}`}
                            title={`${b.guest.firstName} ${b.guest.lastName} · ${formatRange(b.checkIn, b.checkOut)} · ${b.status}`}
                            className={`z-10 mx-0.5 my-2.5 flex items-center overflow-hidden rounded-lg px-2 text-xs font-bold whitespace-nowrap shadow-sm hover:opacity-90 ${barTone[b.status] ?? 'bg-ink text-white'}`}
                            style={{ ...pos, gridRow: 1 }}
                          >
                            {b.guest.firstName} {b.guest.lastName}
                          </Link>
                        )
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 border-t border-line px-5 py-3 text-xs text-text">
          <Legend className="bg-ink" label="Confirmed" />
          <Legend className="bg-amber" label="Pending" />
          <Legend className="bg-sky-700" label="Checked in" />
          <Legend className="bg-line-strong" label="Checked out" />
          <Legend className="border border-line-strong bg-[repeating-linear-gradient(135deg,#e8e8e4_0_4px,#f3f3f1_4px_8px)]" label="Blocked" />
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-[380px_1fr]">
        <Card title="Block dates">
          <p className="mb-4 text-sm text-text">Close nights for maintenance, deep cleans or your own use. Guests cannot book them.</p>
          <ActionForm action={addBlock} resetOnSuccess className="space-y-4">
            <NativeSelect label="Property" name="staySlug" options={db.stays.map((s) => ({ value: s.slug, label: s.name }))} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="From (first night)" name="from" type="date" required />
              <Input label="To (morning after)" name="to" type="date" required />
            </div>
            <Input label="Reason" name="reason" placeholder="e.g. Maintenance" maxLength={60} />
            <Submit>Block dates</Submit>
          </ActionForm>
        </Card>

        <Card title="Blocked dates coming up" pad={false}>
          <Table head={['Property', 'Dates', 'Reason', '']} empty="No dates blocked.">
            {upcomingBlocks.map((b) => (
              <tr key={b.id}>
                <td className={`${td} font-semibold text-ink`}>{stayName(b.staySlug)}</td>
                <td className={`${td} whitespace-nowrap`}>
                  {formatRange(b.from, b.to)} <span className="text-muted">· {daysBetween(b.from, b.to)} nights</span>
                </td>
                <td className={td}>{b.reason}</td>
                <td className={`${td} text-right`}>
                  <ActionForm action={removeBlock} quiet>
                    <input type="hidden" name="id" value={b.id} />
                    <Submit tone="outline" size="sm">
                      Reopen
                    </Submit>
                  </ActionForm>
                </td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </>
  )
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-3 w-5 rounded ${className}`} /> {label}
    </span>
  )
}
