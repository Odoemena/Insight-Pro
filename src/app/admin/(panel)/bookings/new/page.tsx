import type { Metadata } from 'next'
import { BookingEditor } from '../../../../../components/admin/BookingEditor'
import { PageHead } from '../../../../../components/admin/ui'
import { toStay } from '../../../../../server/public'
import { readDb } from '../../../../../server/store'

export const metadata: Metadata = { title: 'New booking' }

type Props = { searchParams: Promise<{ stay?: string; checkIn?: string; checkOut?: string }> }

export default async function NewBookingPage({ searchParams }: Props) {
  const { stay, checkIn, checkOut } = await searchParams
  const db = await readDb()
  return (
    <>
      <PageHead title="New booking" intro="For bookings taken by phone or email, or made on another site." back={{ href: '/admin/bookings', label: 'Bookings' }} />
      <BookingEditor stays={db.stays.map((s) => toStay(db, s))} promos={db.promos} defaults={{ staySlug: stay, checkIn, checkOut }} />
    </>
  )
}
