'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check } from 'lucide-react'
import Link from 'next/link'
import { subscribe } from '../../services/forms'

const schema = z.object({
  name: z.string().trim().min(1, 'Please add your name').max(100),
  email: z.email('Please check your email address').max(200),
  // UK rules: marketing needs a clear, unticked opt-in
  consent: z.literal(true, { error: 'Please tick the box so we can email you' }),
})

type Values = z.input<typeof schema>

type Props = {
  /** `light` for navy backgrounds */
  tone?: 'dark' | 'light'
}

export function NewsletterForm({ tone = 'dark' }: Props) {
  const light = tone === 'light'
  const [done, setDone] = useState(false)
  const [failed, setFailed] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', consent: false as unknown as true } })

  const onSubmit = handleSubmit(async (v) => {
    setFailed(false)
    try {
      await subscribe({ name: v.name, email: v.email, consent: true })
      setDone(true)
    } catch {
      setFailed(true)
    }
  })

  if (done) {
    return (
      <p role="status" className={`flex items-center gap-3 rounded-xl px-5 py-4 ${light ? 'bg-white/10 text-white' : 'bg-white text-ink'}`}>
        <Check className={`h-5 w-5 shrink-0 ${light ? 'text-brass-light' : 'text-coral'}`} /> Thank you, you are on the list. Look out for our next offer.
      </p>
    )
  }

  const field = light
    ? 'h-12 w-full rounded-xl border border-white/20 bg-white/5 px-4 text-white outline-none transition-colors placeholder:text-white/45 focus:border-brass-light focus:ring-1 focus:ring-brass-light'
    : 'h-12 w-full rounded-xl border border-line-strong bg-white px-4 text-ink outline-none transition-colors placeholder:text-muted focus:border-ink focus:ring-1 focus:ring-ink'
  const error = `mt-1.5 text-sm ${light ? 'text-brass-light' : 'text-danger'}`

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`nl-name-${tone}`} className="sr-only">
            Your name
          </label>
          <input id={`nl-name-${tone}`} {...register('name')} placeholder="Your name" autoComplete="name" className={field} />
          {errors.name && <p className={error}>{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor={`nl-email-${tone}`} className="sr-only">
            Email address
          </label>
          <input id={`nl-email-${tone}`} {...register('email')} type="email" placeholder="Email address" autoComplete="email" className={field} />
          {errors.email && <p className={error}>{errors.email.message}</p>}
        </div>
      </div>
      <label className={`flex items-start gap-3 text-sm leading-relaxed ${light ? 'text-white/75' : 'text-text'}`}>
        <input type="checkbox" {...register('consent')} className={`mt-1 h-4 w-4 shrink-0 ${light ? 'accent-brass-light' : 'accent-coral'}`} />
        <span>
          Yes, email me offers and news from InsightPro. You can unsubscribe at any time. See our{' '}
          <Link href="/policies/privacy" className={`underline underline-offset-2 ${light ? 'hover:text-white' : 'hover:text-coral'}`}>
            privacy policy
          </Link>
          .
        </span>
      </label>
      {errors.consent && <p className={error}>{errors.consent.message}</p>}
      {failed && <p className={error}>Sorry, that did not go through. Please try again.</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className={`h-12 rounded-full px-7 text-sm font-semibold tracking-[0.16em] uppercase transition-colors disabled:opacity-60 ${
          light ? 'bg-brass-light text-navy-deep hover:bg-white' : 'bg-ink text-white hover:bg-ink-soft'
        }`}
      >
        {isSubmitting ? 'Signing you up…' : 'Sign me up'}
      </button>
    </form>
  )
}
