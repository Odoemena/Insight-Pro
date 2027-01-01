import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ReviewForm } from '../../../../components/shared/ReviewForm'
import { Container } from '../../../../components/ui/Container'
import { formatDate } from '../../../../lib/dates'
import { reviewTokenMatches } from '../../../../server/reviewToken'
import { readDb } from '../../../../server/store'

export const metadata: Metadata = { title: 'Review your stay', robots: { index: false } }

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> }

/* The page behind "Leave a review" in the email sent after check-out */
export default async function ReviewPage({ params, searchParams }: Props) {
  const { id } = await params
  const { t } = await searchParams
  const db = await readDb()
  const b = db.bookings.find((x) => x.id === id)
  if (!b || !reviewTokenMatches(b.reviewToken, t)) notFound()
  const stayName = db.stays.find((s) => s.slug === b.staySlug)?.name ?? b.staySlug

  return (
    <div className="bg-surface pb-16">
      <Container className="pt-10">
        <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">How was {stayName}?</h1>
        <p className="mt-2 text-text">
          Your stay, {formatDate(b.checkIn, 'medium')} – {formatDate(b.checkOut, 'medium')}. Thank you for taking a minute.
        </p>
        <div className="mt-8">
          {b.reviewedAt ? (
            <div className="rounded-2xl border border-line bg-white p-8 text-center">
              <p className="text-xl font-extrabold text-ink">Thank you, we already have your review.</p>
            </div>
          ) : (
            <ReviewForm id={b.id} token={t!} defaultName={b.guest.firstName} />
          )}
        </div>
        </div>
      </Container>
    </div>
  )
}
