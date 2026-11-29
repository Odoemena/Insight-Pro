import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { BookingForm } from '../../../../components/booking/BookingForm'
import { CheckoutSteps } from '../../../../components/booking/CheckoutSteps'
import { Container } from '../../../../components/ui/Container'
import { getSettings, getStay } from '../../../../server/public'
import { readSearch } from '../../../../lib/search'

export const metadata: Metadata = { title: 'Your details', robots: { index: false } }

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function BookPage({ params, searchParams }: Props) {
  const [stay, settings] = await Promise.all([getStay((await params).slug), getSettings()])
  if (!stay) notFound()
  const query = new URLSearchParams()
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === 'string') query.set(k, v)
  const { checkIn, checkOut, guests } = readSearch(query)

  return (
    <div className="bg-surface pb-16">
      <Container className="pt-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href={`/stays/${stay.slug}${query.size ? `?${query}` : ''}`} className="inline-flex items-center gap-2 text-sm font-bold text-ink hover:underline">
            <ArrowLeft className="h-4 w-4" /> Back to {stay.name}
          </Link>
          <CheckoutSteps current={1} />
        </div>
        <h1 className="mt-6 mb-6 text-3xl font-extrabold">Your details</h1>
        {!settings.bookings.accepting ? (
          <div className="max-w-xl rounded-2xl border border-line bg-white p-8">
            <p className="text-xl font-bold">Online booking is paused</p>
            <p className="mt-3 text-text">{settings.bookings.closedMessage}</p>
            <Link href="/contact" className="mt-5 inline-flex h-12 items-center rounded-full bg-coral px-6 font-extrabold text-white">
              Contact us
            </Link>
          </div>
        ) : checkIn && checkOut ? (
          <BookingForm stay={stay} checkIn={checkIn} checkOut={checkOut} guests={Math.min(guests, stay.guests)} />
        ) : (
          <div className="max-w-xl rounded-2xl border border-line bg-white p-8">
            <p className="text-xl font-bold">Choose your dates first</p>
            <Link href={`/stays/${stay.slug}#availability`} className="mt-5 inline-flex h-12 items-center rounded-full bg-coral px-6 font-extrabold text-white">
              See availability
            </Link>
          </div>
        )}
      </Container>
    </div>
  )
}
