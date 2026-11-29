import { site } from '../content/site'
import { stays } from '../content/stays'
import { daysBetween, today } from '../lib/dates'
import { quote } from '../lib/booking'
import type { Booking, BookingSource, Db } from '../types'

/*
 * The store's starting point the first time the admin runs: the built-in apartments and
 * settings, plus the sample bookings the calendars have always shown (marked as samples so
 * they are easy to spot and cancel).
 */

const sampleGuests = [
  ['Sample', 'Guest A'],
  ['Sample', 'Guest B'],
  ['Sample', 'Guest C'],
  ['Sample', 'Guest D'],
  ['Sample', 'Guest E'],
]
const sources: BookingSource[] = ['airbnb', 'direct', 'booking.com', 'direct', 'phone']

export function seedDb(): Db {
  const now = new Date().toISOString()
  let ref = 1001
  const bookings: Booking[] = []

  for (const stay of stays) {
    for (const b of stay.booked) {
      const n = bookings.length
      const [firstName, lastName] = sampleGuests[n % sampleGuests.length]
      const total = quote({ ...stay, booked: [] }, b.from, b.to).total
      const past = b.to <= today()
      const current = b.from <= today() && b.to > today()
      bookings.push({
        id: crypto.randomUUID(),
        ref: `IP-${ref++}`,
        staySlug: stay.slug,
        checkIn: b.from,
        checkOut: b.to,
        guests: Math.min(2, stay.guests),
        guest: { firstName, lastName, email: `sample${n + 1}@example.com`, phone: '07700 900000' },
        source: sources[n % sources.length],
        status: past ? 'checked-out' : current ? 'checked-in' : 'confirmed',
        payment: past || current || daysBetween(today(), b.from) < site.balanceDaysBefore ? 'paid' : 'deposit',
        total,
        paid: past || current ? total : Math.round(total * site.depositShare * 100) / 100,
        quotedTotal: total,
        notes: 'Sample booking from the preview. Cancel or delete it once real bookings come in.',
        createdAt: now,
        updatedAt: now,
      })
    }
  }

  return {
    version: 1,
    stays: stays.map(({ booked: _booked, policy: _policy, reviews: _reviews, ...s }) => ({ ...s, status: 'live', createdAt: now, updatedAt: now })),
    bookings,
    blocks: [],
    reviews: [],
    promos: [],
    messages: [],
    subscribers: [],
    settings: {
      business: { email: site.email, phone: site.phone, whatsapp: site.whatsapp, instagram: site.instagram },
      policy: {
        checkInFrom: site.checkInFrom,
        checkOutBy: site.checkOutBy,
        depositShare: site.depositShare,
        balanceDaysBefore: site.balanceDaysBefore,
        freeCancellationDays: site.freeCancellationDays,
      },
      bookings: { accepting: true, closedMessage: 'We are not taking online bookings right now. Please contact us and we will help you directly.', horizonDays: 365 },
      announcement: { enabled: false, text: '', link: '' },
    },
    activity: [{ id: crypto.randomUUID(), at: now, action: 'Admin set up', detail: 'Started with the built-in apartments and sample bookings' }],
    nextRef: ref,
  }
}
