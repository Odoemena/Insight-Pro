import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { BookingForm } from '../../../components/booking/BookingForm'
import { Container } from '../../../components/ui/Container'
import { findStay } from '../../../content/stays'
import { readSearch } from '../../../lib/search'

export const metadata: Metadata = { title: 'Confirm and pay', robots: { index: false } }

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export default async function BookPage({ params, searchParams }: Props) {
  const stay = findStay((await params).slug)
  if (!stay) notFound()
  const query = new URLSearchParams()
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === 'string') query.set(k, v)
  const { checkIn, checkOut, guests } = readSearch(query)

  return (
    <Container className="pt-10 pb-10">
      <Link href={`/stays/${stay.slug}${query.size ? `?${query}` : ''}`} className="inline-flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Back to {stay.name}
      </Link>
      <h1 className="mt-5 mb-10 font-display text-5xl text-ink sm:text-6xl">
        Confirm and <em className="text-gold-deep">pay</em>
      </h1>
      {checkIn && checkOut ? (
        <BookingForm stay={stay} checkIn={checkIn} checkOut={checkOut} guests={Math.min(guests, stay.guests)} />
      ) : (
        <div className="max-w-xl rounded-[28px] border border-line bg-white p-8">
          <p className="font-display text-3xl text-ink">Choose your dates first</p>
          <Link href={`/stays/${stay.slug}#availability`} className="mt-6 inline-block rounded-full bg-navy px-6 py-3 font-semibold text-cream">
            See availability
          </Link>
        </div>
      )}
    </Container>
  )
}
