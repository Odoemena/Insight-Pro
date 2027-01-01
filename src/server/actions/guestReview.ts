'use server'

import { z } from 'zod'
import type { ActionState } from '../actionState'
import { refreshAll } from '../admin'
import { reviewTokenMatches } from '../reviewToken'
import { mutate, newId, nowISO, readDb } from '../store'

/*
 * A guest's review, sent from the link in their "How was your stay?" email (/review/<id>?t=…).
 * One per booking. It arrives as "pending" in admin › Reviews, and shows on the website once
 * the admin publishes it.
 */

const schema = z.object({
  name: z.string().trim().min(1, 'Please add your name').max(60),
  rating: z.coerce.number<number>().int().min(1, 'Please choose a star rating').max(5),
  title: z.string().trim().max(80),
  body: z.string().trim().min(10, 'Please write a sentence or two').max(2000),
})

export async function submitReview(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const id = String(fd.get('id') ?? '')
  const token = String(fd.get('t') ?? '')
  const v = schema.safeParse({ name: fd.get('name'), rating: fd.get('rating'), title: fd.get('title') ?? '', body: fd.get('body') })
  if (!v.success) return { error: v.error.issues[0].message }

  const booking = (await readDb()).bookings.find((b) => b.id === id)
  if (!booking || !reviewTokenMatches(booking.reviewToken, token)) return { error: 'This review link is not valid. Please use the link in your email.' }
  if (booking.reviewedAt) return { ok: true, message: 'Thank you, we already have your review.' }

  const saved = await mutate(
    (db) => {
      const b = db.bookings.find((x) => x.id === id)
      if (!b || b.reviewedAt) return false
      b.reviewedAt = nowISO()
      db.reviews.push({
        id: newId(),
        staySlug: b.staySlug,
        name: v.data.name,
        rating: v.data.rating,
        title: v.data.title || undefined,
        body: v.data.body,
        stayedOn: b.checkIn,
        status: 'pending',
        createdAt: nowISO(),
      })
      return true
    },
    { action: 'Review received', detail: `${booking.ref}: ${v.data.rating} stars from ${v.data.name}` },
  )
  if (saved) refreshAll()
  return { ok: true, message: 'Thank you for your review.' }
}
