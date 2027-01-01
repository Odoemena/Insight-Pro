'use server'

import { z } from 'zod'
import { formatRange } from '../../lib/dates'
import type { MessageStatus, ReviewStatus } from '../../types'
import type { ActionState } from '../actionState'
import { bool, clash, dateRangeError, num, refreshAll, str } from '../admin'
import { requireAdmin } from '../auth'
import { saveUpload } from '../media'
import { mutate, newId, nowISO, readDb } from '../store'

const done = (message: string): ActionState => {
  refreshAll()
  return { ok: true, message }
}

/* ---------- Blocked dates ---------- */

export async function addBlock(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const staySlug = str(fd, 'staySlug')
  const from = str(fd, 'from')
  const to = str(fd, 'to')
  const reason = str(fd, 'reason') || 'Blocked'
  const db = await readDb()
  const stay = db.stays.find((s) => s.slug === staySlug)
  if (!stay) return { error: 'Choose a property.' }
  const bad = dateRangeError(from, to)
  if (bad) return { error: bad }
  const taken = clash(db, staySlug, from, to)
  if (taken) return { error: `Those dates overlap a booking or another block (${formatRange(taken.from, taken.to)}).` }
  await mutate(
    (db) => {
      db.blocks.push({ id: newId(), staySlug, from, to, reason, createdAt: nowISO() })
    },
    { action: 'Dates blocked', detail: `${stay.name}, ${formatRange(from, to)}: ${reason}` },
  )
  return done('Dates blocked. Guests can no longer book them.')
}

export async function removeBlock(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const db = await readDb()
  const block = db.blocks.find((b) => b.id === id)
  if (!block) return { error: 'Already removed.' }
  await mutate(
    (db) => {
      db.blocks = db.blocks.filter((b) => b.id !== id)
    },
    { action: 'Dates reopened', detail: `${block.staySlug}, ${formatRange(block.from, block.to)}` },
  )
  return done('Dates reopened.')
}

/* ---------- Reviews ---------- */

const reviewSchema = z.object({
  staySlug: z.string().min(1, 'Choose a property'),
  name: z.string().trim().min(1, 'Add the guest’s name').max(80),
  rating: z.coerce.number<number>().int().min(1, 'Give a rating from 1 to 5').max(5),
  title: z.string().trim().max(120),
  body: z.string().trim().min(3, 'Add the review text').max(3000),
  stayedOn: z.union([z.string().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal('')]),
  status: z.enum(['pending', 'published', 'hidden']),
})

export async function addReview(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const v = reviewSchema.safeParse(Object.fromEntries(['staySlug', 'name', 'rating', 'title', 'body', 'stayedOn', 'status'].map((k) => [k, str(fd, k)])))
  if (!v.success) return { error: v.error.issues[0].message }
  await mutate(
    (db) => {
      db.reviews.unshift({ id: newId(), ...v.data, title: v.data.title || undefined, stayedOn: v.data.stayedOn || undefined, createdAt: nowISO() })
    },
    { action: 'Review added', detail: `${v.data.name} (${v.data.rating}★)` },
  )
  return done('Review added.')
}

export async function updateReview(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const status = str(fd, 'status') as ReviewStatus
  const reply = fd.has('reply') ? str(fd, 'reply') : undefined
  await mutate(
    (db) => {
      const r = db.reviews.find((x) => x.id === id)
      if (!r) return
      if (['pending', 'published', 'hidden'].includes(status)) r.status = status
      if (reply !== undefined) r.reply = reply || undefined
    },
    { action: 'Review updated', detail: status ? `Set to ${status}` : 'Reply saved' },
  )
  return done(status === 'published' ? 'Published on the website.' : status === 'hidden' ? 'Hidden from the website.' : 'Saved.')
}

export async function deleteReview(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  await mutate(
    (db) => {
      db.reviews = db.reviews.filter((r) => r.id !== id)
    },
    { action: 'Review deleted', detail: id.slice(0, 8) },
  )
  return done('Review deleted.')
}

/* ---------- Promo codes ---------- */

export async function savePromo(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const code = str(fd, 'code').toUpperCase().replace(/\s+/g, '')
  const kind = str(fd, 'kind') === 'fixed' ? 'fixed' : 'percent'
  const value = num(fd, 'value')
  const validFrom = str(fd, 'validFrom') || undefined
  const validTo = str(fd, 'validTo') || undefined
  if (!/^[A-Z0-9_-]{3,30}$/.test(code)) return { error: 'Codes are 3 to 30 letters or numbers, with no spaces.' }
  if (value === undefined || isNaN(value) || value <= 0) return { error: 'Enter how much the code takes off.' }
  if (kind === 'percent' && value > 100) return { error: 'A percentage cannot be over 100.' }
  if (validFrom && validTo && validFrom > validTo) return { error: 'The end date must be on or after the start date.' }
  const db = await readDb()
  if (db.promos.some((p) => p.code === code && p.id !== id)) return { error: `The code ${code} already exists.` }
  const fields = {
    code,
    kind,
    value,
    description: str(fd, 'description') || undefined,
    validFrom,
    validTo,
    minNights: num(fd, 'minNights') || undefined,
    maxUses: num(fd, 'maxUses') || undefined,
    staySlugs: fd.getAll('staySlugs').map(String).filter(Boolean),
    active: bool(fd, 'active'),
  } as const
  await mutate(
    (db) => {
      const existing = db.promos.find((p) => p.id === id)
      if (existing) Object.assign(existing, fields)
      else db.promos.unshift({ id: newId(), uses: 0, createdAt: nowISO(), ...fields })
    },
    { action: id ? 'Promo code changed' : 'Promo code added', detail: code },
  )
  return done(id ? 'Promo code saved.' : `Promo code ${code} created.`)
}

export async function togglePromo(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  let code = ''
  await mutate((db) => {
    const p = db.promos.find((x) => x.id === id)
    if (!p) return
    p.active = !p.active
    code = `${p.code} ${p.active ? 'on' : 'off'}`
  })
  return done(`Switched ${code}.`)
}

export async function deletePromo(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  await mutate(
    (db) => {
      db.promos = db.promos.filter((p) => p.id !== id)
    },
    { action: 'Promo code deleted', detail: id.slice(0, 8) },
  )
  return done('Promo code deleted.')
}

/* ---------- Messages ---------- */

export async function setMessageStatus(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const ids = fd.getAll('id').map(String)
  const status = str(fd, 'status') as MessageStatus | 'delete'
  await mutate((db) => {
    if (status === 'delete') db.messages = db.messages.filter((m) => !ids.includes(m.id))
    else for (const m of db.messages) if (ids.includes(m.id)) m.status = status
  })
  return done(status === 'delete' ? 'Deleted.' : 'Updated.')
}

/* ---------- Subscribers ---------- */

export async function addSubscriber(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const email = str(fd, 'email').toLowerCase()
  if (!z.email().safeParse(email).success) return { error: 'Check the email address.' }
  const db = await readDb()
  if (db.subscribers.some((s) => s.email === email)) return { error: 'That email is already on the list.' }
  await mutate(
    (db) => {
      db.subscribers.unshift({ id: newId(), name: str(fd, 'name'), email, source: 'Added by admin', createdAt: nowISO() })
    },
    { action: 'Subscriber added', detail: email },
  )
  return done('Added. Only add people who have agreed to hear from you.')
}

export async function updateSubscriber(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const id = str(fd, 'id')
  const op = str(fd, 'op')
  await mutate(
    (db) => {
      if (op === 'delete') db.subscribers = db.subscribers.filter((s) => s.id !== id)
      else {
        const s = db.subscribers.find((x) => x.id === id)
        if (s) s.unsubscribed = op === 'unsubscribe'
      }
    },
    { action: 'Subscriber', detail: op },
  )
  return done(op === 'delete' ? 'Deleted.' : 'Updated.')
}

/* ---------- Settings ---------- */

const settingsSchema = z.object({
  email: z.email('Check the contact email'),
  phone: z.string().trim().max(30),
  whatsapp: z.string().trim().regex(/^\d{0,15}$/, 'WhatsApp is the number in international format with no + or spaces, e.g. 447700900123'),
  instagram: z.union([z.url('The Instagram link must be a full web address'), z.literal('')]),
  checkInFrom: z.string().trim().min(1, 'Add the check-in time').max(20),
  checkOutBy: z.string().trim().min(1, 'Add the check-out time').max(20),
  depositPercent: z.coerce.number<number>().min(0).max(100),
  balanceDaysBefore: z.coerce.number<number>().int().min(0).max(365),
  freeCancellationDays: z.coerce.number<number>().int().min(0).max(365),
  closedMessage: z.string().trim().max(400),
  announcementText: z.string().trim().max(200),
  announcementLink: z.union([z.string().regex(/^\/[^\s]*$/, 'The banner link must start with / (a page on this site)'), z.literal('')]),
  replyTime: z.string().trim().max(80),
  legalName: z.string().trim().max(120),
  companyNumber: z.string().trim().toUpperCase().regex(/^([A-Z]{2}\d{6}|\d{8})?$/, 'The company number is 8 characters, e.g. 12345678 or SC123456'),
  registeredIn: z.string().trim().max(60),
  registeredOffice: z.string().trim().max(200),
  hostName: z.string().trim().max(60),
  hostIntro: z.string().trim().max(600),
})

const HOST_PHOTO_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
/** Server actions accept up to 4 MB in total (next.config.ts) */
const HOST_PHOTO_MAX = 3.5 * 1024 * 1024

export async function saveSettings(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const keys = Object.keys(settingsSchema.shape)
  const v = settingsSchema.safeParse(Object.fromEntries(keys.map((k) => [k, str(fd, k)])))
  if (!v.success) return { error: v.error.issues[0].message }
  const s = v.data
  if (bool(fd, 'announcementEnabled') && !s.announcementText) return { error: 'Add the banner text, or switch the banner off.' }
  if (s.companyNumber && !s.registeredOffice) return { error: 'Add the registered office address to go with the company number.' }

  // Host photo: a new upload replaces the old one; "remove" clears it
  const file = fd.get('hostPhoto')
  let newPhoto: string | undefined
  if (file instanceof File && file.size > 0) {
    const ext = HOST_PHOTO_TYPES[file.type]
    if (!ext) return { error: 'The host photo must be a JPEG, PNG or WebP image.' }
    if (file.size > HOST_PHOTO_MAX) return { error: 'The host photo is over 3.5 MB. Please use a smaller copy.' }
    try {
      newPhoto = await saveUpload('host', `${crypto.randomUUID().slice(0, 12)}.${ext}`, Buffer.from(await file.arrayBuffer()))
    } catch (e) {
      console.error('Host photo upload failed', e)
      return { error: 'The host photo could not be saved. Please try again.' }
    }
  }

  await mutate(
    (db) => {
      const photo = newPhoto ?? (bool(fd, 'removeHostPhoto') ? '' : (db.settings.host?.photo ?? ''))
      db.settings = {
        business: {
          email: s.email,
          phone: s.phone,
          whatsapp: s.whatsapp,
          instagram: s.instagram,
          replyTime: s.replyTime,
          legalName: s.legalName,
          companyNumber: s.companyNumber,
          registeredIn: s.registeredIn,
          registeredOffice: s.registeredOffice,
        },
        host: { name: s.hostName, intro: s.hostIntro, photo },
        policy: {
          checkInFrom: s.checkInFrom,
          checkOutBy: s.checkOutBy,
          depositShare: s.depositPercent / 100,
          balanceDaysBefore: s.balanceDaysBefore,
          freeCancellationDays: s.freeCancellationDays,
        },
        bookings: { accepting: bool(fd, 'accepting'), closedMessage: s.closedMessage || db.settings.bookings.closedMessage, horizonDays: db.settings.bookings.horizonDays },
        announcement: { enabled: bool(fd, 'announcementEnabled'), text: s.announcementText, link: s.announcementLink },
      }
    },
    { action: 'Settings saved', detail: bool(fd, 'accepting') ? 'Bookings open' : 'Bookings paused' },
  )
  return done('Settings saved. The website uses them now.')
}
