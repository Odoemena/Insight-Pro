'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Check } from 'lucide-react'
import { stays } from '../../content/stays'
import { sendMessage } from '../../services/forms'

const schema = z.object({
  name: z.string().trim().min(1, 'Please add your name').max(100),
  email: z.email('Please check your email address').max(200),
  phone: z.string().trim().max(30),
  stay: z.string(),
  message: z.string().trim().min(5, 'Please add a short message').max(3000),
})

type Values = z.input<typeof schema>

export function ContactForm() {
  const [done, setDone] = useState(false)
  const [failed, setFailed] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { name: '', email: '', phone: '', stay: 'Not sure yet', message: '' } })

  const onSubmit = handleSubmit(async (v) => {
    setFailed(false)
    try {
      await sendMessage(v)
      setDone(true)
    } catch {
      setFailed(true)
    }
  })

  if (done) {
    return (
      <div role="status" className="rounded-[28px] border border-line bg-white p-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-navy text-gold">
          <Check className="h-6 w-6" />
        </span>
        <p className="mt-5 font-display text-3xl text-ink">Thank you</p>
        <p className="mt-2 text-text">We have your message and will reply by email as soon as we can.</p>
      </div>
    )
  }

  const field = 'w-full rounded-2xl border border-line bg-white px-4 py-3 text-ink outline-none transition-colors placeholder:text-muted focus:border-navy'
  const label = 'mb-1.5 block text-sm font-semibold text-ink'
  const err = (m?: string) => m && <p className="mt-1.5 text-sm text-danger">{m}</p>

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5 rounded-[28px] border border-line bg-white p-6 sm:grid-cols-2 sm:p-8">
      <div>
        <label htmlFor="c-name" className={label}>
          Name
        </label>
        <input id="c-name" {...register('name')} autoComplete="name" className={field} />
        {err(errors.name?.message)}
      </div>
      <div>
        <label htmlFor="c-email" className={label}>
          Email
        </label>
        <input id="c-email" type="email" {...register('email')} autoComplete="email" className={field} />
        {err(errors.email?.message)}
      </div>
      <div>
        <label htmlFor="c-phone" className={label}>
          Phone <span className="font-normal text-muted">(optional)</span>
        </label>
        <input id="c-phone" type="tel" {...register('phone')} autoComplete="tel" className={field} />
      </div>
      <div>
        <label htmlFor="c-stay" className={label}>
          Apartment
        </label>
        <select id="c-stay" {...register('stay')} className={field}>
          <option>Not sure yet</option>
          {stays.map((s) => (
            <option key={s.slug}>{s.name}</option>
          ))}
          <option>Long stay (a month or more)</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="c-message" className={label}>
          Message
        </label>
        <textarea id="c-message" rows={5} {...register('message')} placeholder="Your dates, number of guests and any questions" className={field} />
        {err(errors.message?.message)}
      </div>
      {failed && <p className="text-sm text-danger sm:col-span-2">Sorry, that did not go through. Please try again or email us.</p>}
      <div className="sm:col-span-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-navy px-7 py-3.5 font-semibold text-cream transition-all duration-300 hover:-translate-y-0.5 hover:bg-navy-soft disabled:opacity-60"
        >
          {isSubmitting ? 'Sending…' : 'Send message'}
        </button>
      </div>
    </form>
  )
}
