'use client'

import { useActionState, useState } from 'react'
import { Check, Star } from 'lucide-react'
import { submitReview } from '../../server/actions/guestReview'

const words = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent']

/** The guest's review: a star rating, an optional title and a few words */
export function ReviewForm({ id, token, defaultName }: { id: string; token: string; defaultName: string }) {
  const [state, action, pending] = useActionState(submitReview, {})
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)

  if (state.ok) {
    return (
      <div role="status" className="rounded-2xl border border-line bg-white p-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ink text-brass-light">
          <Check className="h-6 w-6" />
        </span>
        <p className="mt-5 text-2xl font-extrabold text-ink">{state.message}</p>
        <p className="mt-2 text-text">It will appear on the website once our team has checked it.</p>
      </div>
    )
  }

  const field = 'w-full rounded-2xl border border-line-strong bg-white px-4 py-3 text-ink outline-none transition-colors placeholder:text-muted focus:border-ink focus:ring-1 focus:ring-ink'
  const label = 'mb-1.5 block text-sm font-bold text-ink'
  const shown = hover || rating

  return (
    <form action={action} className="grid gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="t" value={token} />
      <fieldset>
        <legend className={label}>Your rating</legend>
        <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="cursor-pointer p-0.5" onMouseEnter={() => setHover(n)}>
              <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="peer sr-only" />
              <Star className={`h-9 w-9 rounded transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-ink ${n <= shown ? 'fill-gold text-gold' : 'text-line-strong'}`} />
              <span className="sr-only">
                {n} {n === 1 ? 'star' : 'stars'}, {words[n]}
              </span>
            </label>
          ))}
          <span className="ml-2 text-sm font-semibold text-text" aria-hidden>
            {words[shown]}
          </span>
        </div>
      </fieldset>
      <div>
        <label htmlFor="r-name" className={label}>
          Your name <span className="font-normal text-muted">(as it will appear)</span>
        </label>
        <input id="r-name" name="name" required maxLength={60} defaultValue={defaultName} autoComplete="given-name" className={field} />
      </div>
      <div>
        <label htmlFor="r-title" className={label}>
          Headline <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="r-title" name="title" maxLength={80} placeholder="e.g. Spotless and so central" className={field} />
      </div>
      <div>
        <label htmlFor="r-body" className={label}>
          Your review
        </label>
        <textarea id="r-body" name="body" required minLength={10} maxLength={2000} rows={5} placeholder="What did you like? Anything we could do better?" className={field} />
      </div>
      {state.error && <p className="text-sm text-danger">{state.error}</p>}
      <div>
        <button type="submit" disabled={pending} className="h-12 rounded-full bg-ink px-6 font-bold text-white transition-colors hover:bg-ink-soft disabled:opacity-60">
          {pending ? 'Sending…' : 'Send review'}
        </button>
      </div>
    </form>
  )
}
