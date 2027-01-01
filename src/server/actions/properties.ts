'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { amenities } from '../../content/amenities'
import type { AmenityKey, Photo, StayRecord } from '../../types'
import type { ActionState } from '../actionState'
import { refreshAll, slugify, str } from '../admin'
import { requireAdmin } from '../auth'
import { isCalendarUrl, syncCalendar } from '../calendarSync'
import { saveUpload } from '../media'
import { mutate, nowISO, readDb } from '../store'

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use a full date')
const pounds = z.coerce.number<number>().min(0, 'Prices cannot be negative').max(100_000)
const optional = <T extends z.ZodType>(s: T) => z.preprocess((v) => (v === '' || v === null ? undefined : v), s.optional())

const photo = z.object({
  src: z.string().min(1),
  srcSet: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  alt: z.string().max(200),
})

const propertySchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'The web address can only use lowercase letters, numbers and dashes').max(60),
  name: z.string().trim().min(1, 'Give the property a name').max(80),
  tagline: z.string().trim().max(120),
  area: z.string().trim().min(1, 'Add the area').max(120),
  summary: z.string().trim().max(400),
  description: z.array(z.string().trim().max(3000)).transform((a) => a.filter(Boolean)),
  highlights: z.array(z.object({ title: z.string().trim().max(60), body: z.string().trim().max(200) })).transform((a) => a.filter((h) => h.title)),
  guests: z.coerce.number<number>().int().min(1, 'Sleeps at least 1').max(50),
  bedrooms: z.coerce.number<number>().int().min(0).max(30),
  beds: z.coerce.number<number>().int().min(1).max(50),
  bathrooms: z.coerce.number<number>().min(0).max(30),
  amenities: z.array(z.string()).transform((a) => a.filter((k): k is AmenityKey => k in amenities)),
  perfectFor: z.array(z.string().trim().max(40)).transform((a) => a.filter(Boolean)),
  pricing: z.object({
    nightly: pounds.refine((n) => n > 0, 'Add the nightly price'),
    weekend: optional(pounds),
    cleaningFee: pounds,
    minNights: z.coerce.number<number>().int().min(1).max(365),
    seasons: z
      .array(z.object({ label: z.string().trim().min(1, 'Name each seasonal rate').max(60), from: date, to: date, nightly: pounds }))
      .refine((a) => a.every((s) => s.from <= s.to), 'Each seasonal rate must end on or after its start date'),
  }),
  location: z.object({ lat: z.coerce.number<number>().min(-90).max(90), lng: z.coerce.number<number>().min(-180).max(180) }),
  rating: optional(z.object({ score: z.coerce.number<number>().min(0).max(5), count: z.coerce.number<number>().int().min(0), source: z.string().trim().max(40) })),
  houseRules: z.array(z.string().trim().max(200)).transform((a) => a.filter(Boolean)),
  gallery: z.array(photo).min(1, 'Add at least one photo'),
  coverIndex: z.number().int().min(0),
  status: z.enum(['live', 'hidden']),
  policyOverride: z.object({
    checkInFrom: optional(z.string().trim().max(20)),
    checkOutBy: optional(z.string().trim().max(20)),
    depositShare: optional(z.coerce.number<number>().min(0).max(1)),
    balanceDaysBefore: optional(z.coerce.number<number>().int().min(0).max(365)),
    freeCancellationDays: optional(z.coerce.number<number>().int().min(0).max(365)),
  }),
  arrivalGuide: z.object({
    address: z.string().trim().max(300),
    doorCode: z.string().trim().max(100),
    wifiName: z.string().trim().max(100),
    wifiPassword: z.string().trim().max(100),
    parking: z.string().trim().max(1000),
    directions: z.string().trim().max(2000),
    notes: z.string().trim().max(2000),
  }),
  calendarImportUrl: z
    .string()
    .trim()
    .max(1000)
    .refine((u) => !u || isCalendarUrl(u), 'The Airbnb calendar link must be a full https:// web address'),
})

export type PropertyInput = z.input<typeof propertySchema>

/** Saves a new or changed property. `original` is the slug before editing (empty for new). */
export async function saveProperty(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  let raw: unknown
  try {
    raw = JSON.parse(str(fd, 'data'))
  } catch {
    return { error: 'The form could not be read. Please reload and try again.' }
  }
  const parsed = propertySchema.safeParse(raw)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return { error: `${issue.message}${issue.path.length ? ` (${issue.path.join(' › ')})` : ''}` }
  }
  const { coverIndex, gallery, policyOverride, rating, arrivalGuide, calendarImportUrl, ...v } = parsed.data
  const original = str(fd, 'original')

  const db = await readDb()
  if (v.slug !== original && db.stays.some((s) => s.slug === v.slug)) return { error: `Another property already uses the web address “${v.slug}”.` }
  if (original && !db.stays.some((s) => s.slug === original)) return { error: 'That property no longer exists.' }

  const cleanPolicy = Object.fromEntries(Object.entries(policyOverride).filter(([, x]) => x !== undefined))
  const now = nowISO()
  const previous = original ? db.stays.find((s) => s.slug === original) : undefined
  // Keep the nights already read from Airbnb unless the link changed
  const sameLink = previous?.calendarSync?.importUrl === calendarImportUrl
  const calendarSync = calendarImportUrl ? (sameLink && previous?.calendarSync ? previous.calendarSync : { importUrl: calendarImportUrl, ranges: [] }) : undefined
  const record: StayRecord = {
    ...v,
    pricing: { ...v.pricing, seasons: v.pricing.seasons.length ? v.pricing.seasons : undefined },
    rating: rating && rating.count > 0 ? rating : undefined,
    gallery,
    cover: gallery[Math.min(coverIndex, gallery.length - 1)],
    policyOverride: Object.keys(cleanPolicy).length ? cleanPolicy : undefined,
    arrivalGuide: Object.values(arrivalGuide).some(Boolean) ? arrivalGuide : undefined,
    calendarSync,
    createdAt: now,
    updatedAt: now,
  }

  await mutate(
    (db) => {
      if (!original) {
        db.stays.push(record)
        return
      }
      const i = db.stays.findIndex((s) => s.slug === original)
      db.stays[i] = { ...record, createdAt: db.stays[i].createdAt }
      // A new web address: move everything that points at the old one
      if (v.slug !== original) {
        for (const b of db.bookings) if (b.staySlug === original) b.staySlug = v.slug
        for (const b of db.blocks) if (b.staySlug === original) b.staySlug = v.slug
        for (const r of db.reviews) if (r.staySlug === original) r.staySlug = v.slug
        for (const p of db.promos) p.staySlugs = p.staySlugs.map((s) => (s === original ? v.slug : s))
      }
    },
    { action: original ? 'Property changed' : 'Property added', detail: v.name },
  )
  // A new Airbnb link: read it now, so its dates close straight away
  if (calendarImportUrl && !sameLink) await syncCalendar(v.slug)
  refreshAll()
  if (!original || v.slug !== original) redirect(`/admin/properties/${v.slug}?saved=1`)
  return { ok: true, message: 'Saved. The website shows the changes now.' }
}

const IMAGE_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif', 'image/gif': 'gif' }
const MAX_BYTES = 12 * 1024 * 1024

/** Saves uploaded photos and returns them, ready to add to a gallery */
export async function uploadPhotos(fd: FormData): Promise<{ photos: Photo[]; error?: string }> {
  await requireAdmin()
  const folder = slugify(str(fd, 'folder')) || 'misc'
  const files = fd.getAll('files').filter((f): f is File => f instanceof File && f.size > 0)
  if (!files.length) return { photos: [], error: 'Choose one or more photos.' }
  const photos: Photo[] = []
  for (const file of files) {
    const ext = IMAGE_TYPES[file.type]
    if (!ext) return { photos, error: `${file.name} is not a JPEG, PNG, WebP, AVIF or GIF photo.` }
    if (file.size > MAX_BYTES) return { photos, error: `${file.name} is over 12 MB. Please use a smaller copy.` }
    const name = `${crypto.randomUUID().slice(0, 12)}.${ext}`
    try {
      const src = await saveUpload(folder, name, Buffer.from(await file.arrayBuffer()))
      photos.push({ src, alt: file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ') })
    } catch (e) {
      console.error('Photo upload failed', e)
      return { photos, error: `${file.name} could not be saved. Please try again.` }
    }
  }
  return { photos }
}

export async function setPropertyStatus(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const slug = str(fd, 'slug')
  const status = str(fd, 'status') === 'live' ? 'live' : 'hidden'
  await mutate(
    (db) => {
      const s = db.stays.find((x) => x.slug === slug)
      if (s) s.status = status
    },
    { action: status === 'live' ? 'Property shown' : 'Property hidden', detail: slug },
  )
  refreshAll()
  return { ok: true, message: status === 'live' ? 'Now showing on the website.' : 'Hidden from the website.' }
}

/** Moves a property up or down: the website lists them in this order */
export async function moveProperty(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const slug = str(fd, 'slug')
  const step = str(fd, 'dir') === 'up' ? -1 : 1
  await mutate((db) => {
    const i = db.stays.findIndex((s) => s.slug === slug)
    const j = i + step
    if (i < 0 || j < 0 || j >= db.stays.length) return
    ;[db.stays[i], db.stays[j]] = [db.stays[j], db.stays[i]]
  })
  refreshAll()
  return {}
}

export async function duplicateProperty(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const slug = str(fd, 'slug')
  const db = await readDb()
  const source = db.stays.find((s) => s.slug === slug)
  if (!source) return { error: 'That property no longer exists.' }
  let copySlug = `${slug}-copy`
  for (let n = 2; db.stays.some((s) => s.slug === copySlug); n++) copySlug = `${slug}-copy-${n}`
  const now = nowISO()
  await mutate(
    (db) => {
      db.stays.push({ ...structuredClone(source), slug: copySlug, name: `${source.name} (copy)`, status: 'hidden', rating: undefined, calendarSync: undefined, createdAt: now, updatedAt: now })
    },
    { action: 'Property duplicated', detail: `${source.name} → ${copySlug}` },
  )
  refreshAll()
  redirect(`/admin/properties/${copySlug}`)
}

export async function deleteProperty(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const slug = str(fd, 'slug')
  const db = await readDb()
  const stay = db.stays.find((s) => s.slug === slug)
  if (!stay) return { error: 'That property no longer exists.' }
  const bookings = db.bookings.filter((b) => b.staySlug === slug).length
  if (bookings) return { error: `${stay.name} has ${bookings} booking${bookings === 1 ? '' : 's'}, so it cannot be deleted. Hide it instead to take it off the website.` }
  await mutate(
    (db) => {
      db.stays = db.stays.filter((s) => s.slug !== slug)
      db.blocks = db.blocks.filter((b) => b.staySlug !== slug)
      db.reviews = db.reviews.filter((r) => r.staySlug !== slug)
      for (const p of db.promos) p.staySlugs = p.staySlugs.filter((s) => s !== slug)
    },
    { action: 'Property deleted', detail: stay.name },
  )
  refreshAll()
  redirect('/admin/properties')
}

/** "Sync now" on a property: reads its Airbnb calendar straight away */
export async function syncCalendarNow(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin()
  const result = await syncCalendar(str(fd, 'slug'))
  refreshAll()
  return result.ok
    ? { ok: true, message: `Synced. ${result.nights} booked ${result.nights === 1 ? 'period' : 'periods'} on Airbnb, now closed here.` }
    : { error: result.error }
}
