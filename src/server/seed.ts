import { site } from '../content/site'
import { stays } from '../content/stays'
import type { Db } from '../types'

/*
 * The store's starting point the first time the admin runs: the built-in apartments and
 * settings, with no bookings. Real bookings arrive through the website or are added in the admin.
 */

export function seedDb(): Db {
  const now = new Date().toISOString()

  return {
    version: 1,
    stays: stays.map(({ booked: _booked, policy: _policy, reviews: _reviews, ...s }) => ({ ...s, status: 'live', createdAt: now, updatedAt: now })),
    bookings: [],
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
    activity: [{ id: crypto.randomUUID(), at: now, action: 'Admin set up', detail: 'Started with the built-in apartments' }],
    nextRef: 1001,
  }
}
