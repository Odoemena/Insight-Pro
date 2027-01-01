import { revalidatePath } from 'next/cache'
import { daysBetween } from '../lib/dates'
import type { Db, ISODate } from '../types'
import { takenRanges } from './public'

/** After any change: refresh every page, public and admin, so they show it straight away */
export const refreshAll = () => revalidatePath('/', 'layout')

/* ---------- Reading form fields ---------- */

export const str = (fd: FormData, key: string) => String(fd.get(key) ?? '').trim()
export const num = (fd: FormData, key: string) => {
  const v = str(fd, key)
  return v === '' ? undefined : Number(v)
}
export const bool = (fd: FormData, key: string) => fd.get(key) === 'on' || fd.get(key) === 'true'

/** Pounds, kept to pence */
export const money = (n: number) => Math.round(n * 100) / 100

/** The first booking or block that clashes with these nights, if any */
export function clash(db: Db, slug: string, from: ISODate, to: ISODate, exceptBookingId?: string) {
  return takenRanges(db, slug, exceptBookingId).find((r) => from < r.to && to > r.from)
}

export function dateRangeError(from: string, to: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return 'Please choose both dates.'
  if (daysBetween(from, to) < 1) return 'The end date must be after the start date.'
  return null
}

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
