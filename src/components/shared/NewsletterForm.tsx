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
      <p role="status" className={`flex items-center gap-3 rounded-2xl px-5 py-4 ${light ? 'bg-cream/10 text-cream' : 'bg-white text-ink'}`}>
        <Check className="h-5 w-5 shrink-0 text-gold" /> Thank you, you are on the list. Look out for our next offer.
      </p>
    )
  }

  const field = `w-full rounded-full border px-5 py-3 text-[0.95rem] outline-none transition-colors ${
    light
      ? 'border-cream/25 bg-cream/[0.06] text-cream placeholder:text-cream/50 focus:border-gold'
      : 'border-line bg-white text-ink placeholder:text-muted focus:border-navy'
  }`
  const error = `mt-1.5 pl-5 text-sm ${light ? 'text-gold-soft' : 'text-danger'}`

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
      <label className={`flex items-start gap-3 text-sm leading-relaxed ${light ? 'text-cream/75' : 'text-text'}`}>
        <input type="checkbox" {...register('consent')} className="mt-1 h-4 w-4 shrink-0 accent-gold" />
        <span>
          Yes, email me offers and news from InsightPro. You can unsubscribe at any time. See our{' '}
          <Link href="/policies/privacy" className="underline underline-offset-2 hover:text-gold">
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
        className={`rounded-full px-6 py-3 text-[0.95rem] font-semibold transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60 ${
          light ? 'bg-gold text-navy hover:bg-[#dcb072]' : 'bg-navy text-cream hover:bg-navy-soft'
        }`}
      >
        {isSubmitting ? 'Signing you up…' : 'Sign me up'}
      </button>
    </form>
  )
}
