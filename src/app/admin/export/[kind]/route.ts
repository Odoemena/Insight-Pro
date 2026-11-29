import { isAdmin } from '../../../../server/auth'
import { readDb } from '../../../../server/store'

/** Spreadsheet (CSV) downloads of bookings, guests and subscribers, for signed-in admins only */

const cell = (v: unknown) => {
  const s = v === undefined || v === null ? '' : String(v)
  // Quote everything, and stop spreadsheet apps treating a value as a formula
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`
}
const csv = (rows: unknown[][]) => rows.map((r) => r.map(cell).join(',')).join('\r\n')

export async function GET(_request: Request, { params }: { params: Promise<{ kind: string }> }) {
  if (!(await isAdmin())) return new Response('Please sign in', { status: 401 })
  const { kind } = await params
  const db = await readDb()
  const stayName = (slug: string) => db.stays.find((s) => s.slug === slug)?.name ?? slug
  let rows: unknown[][]

  if (kind === 'bookings') {
    rows = [
      ['Reference', 'Property', 'Check-in', 'Check-out', 'Guests', 'First name', 'Last name', 'Email', 'Phone', 'Source', 'Status', 'Payment', 'Total', 'Paid', 'Promo code', 'Discount', 'Created'],
      ...db.bookings.map((b) => [b.ref, stayName(b.staySlug), b.checkIn, b.checkOut, b.guests, b.guest.firstName, b.guest.lastName, b.guest.email, b.guest.phone, b.source, b.status, b.payment, b.total, b.paid, b.promoCode, b.discount, b.createdAt]),
    ]
  } else if (kind === 'subscribers') {
    rows = [['Name', 'Email', 'Source', 'Signed up', 'Unsubscribed'], ...db.subscribers.map((s) => [s.name, s.email, s.source, s.createdAt, s.unsubscribed ? 'yes' : ''])]
  } else if (kind === 'guests') {
    const map = new Map<string, unknown[]>()
    for (const b of db.bookings) {
      const key = (b.guest.email || `${b.guest.firstName} ${b.guest.lastName}`).toLowerCase()
      const row = map.get(key) ?? [b.guest.firstName, b.guest.lastName, b.guest.email, b.guest.phone, 0, 0]
      row[4] = (row[4] as number) + 1
      if (!['cancelled', 'no-show'].includes(b.status)) row[5] = (row[5] as number) + b.total
      map.set(key, row)
    }
    rows = [['First name', 'Last name', 'Email', 'Phone', 'Bookings', 'Total spent'], ...map.values()]
  } else {
    return new Response('Not found', { status: 404 })
  }

  return new Response(csv(rows), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${kind}-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
    },
  })
}
