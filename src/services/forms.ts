'use server'

import { z } from 'zod'
import { addNewsletterContact, sendEnquiryEmails, sendWelcomeEmail } from '../server/email'
import { mutate, newId, nowISO, readDb } from '../server/store'

/*
 * Form submissions from the public site. Saved to the store, where the admin sees them under
 * Messages and Subscribers. These run on the server, so the input is checked again here.
 */

export type SubscriberInput = { name: string; email: string; consent: true }
export type ContactMessage = { name: string; email: string; phone: string; stay: string; message: string }

const subscriberSchema = z.object({ name: z.string().trim().max(100), email: z.email().max(200), consent: z.literal(true) })
const messageSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(200),
  phone: z.string().trim().max(30),
  stay: z.string().trim().max(120),
  message: z.string().trim().min(5).max(3000),
})

export async function subscribe(input: SubscriberInput) {
  const v = subscriberSchema.parse(input)
  const email = v.email.toLowerCase()
  const isNew = await mutate((db) => {
    const existing = db.subscribers.find((s) => s.email === email)
    if (existing) {
      const wasOff = existing.unsubscribed
      existing.unsubscribed = false
      if (v.name) existing.name = v.name
      return Boolean(wasOff)
    }
    db.subscribers.unshift({ id: newId(), name: v.name, email, source: 'Website footer', createdAt: nowISO() })
    return true
  })
  await addNewsletterContact({ email, name: v.name })
  // Only one welcome per person, not every time they fill the form in again
  if (isNew) await sendWelcomeEmail({ email, name: v.name })
}

export async function sendMessage(input: ContactMessage) {
  const v = messageSchema.parse(input)
  await mutate((db) => {
    db.messages.unshift({ id: newId(), ...v, status: 'new', createdAt: nowISO() })
  })
  await sendEnquiryEmails(await readDb(), v)
}
