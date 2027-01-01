import { createHmac } from 'node:crypto'
import { addDays, today } from '../lib/dates'
import type { CalendarSync, Db, ISODate } from '../types'
import { mutate, readDb } from './store'

/*
 * Two-way calendar sync with Airbnb (or any site that offers iCal calendars).
 *
 *   Airbnb → here: each property can hold Airbnb's "export calendar" link. Those nights are
 *   read regularly and closed on this website (see takenRanges in public.ts). Reads happen:
 *     - in the background after a page is viewed, when the last read is over 30 minutes old;
 *     - just before a guest is sent to payment (so a stale calendar can never cause a double booking);
 *     - from the daily job, and from "Sync now" in the admin.
 *
 *   Here → Airbnb: every property has a private calendar link (/calendar/<slug>/<token>.ics)
 *   listing the nights booked or blocked here. Paste it into Airbnb's "import calendar". The
 *   token is made from CALENDAR_SECRET (or CRON_SECRET), so only someone with the link can read it.
 */

const STALE_MS = 30 * 60_000
const TIMEOUT_MS = 10_000

/* ---------- Reading an iCal file ---------- */

/** "20261214" or "20261214T150000Z" → "2026-12-14" */
function icsDate(value: string): ISODate | null {
  const m = value.trim().match(/^(\d{4})(\d{2})(\d{2})/)
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null
}

/** The nights in an iCal file, [from, to), ignoring anything already in the past */
export function parseIcs(text: string): { from: ISODate; to: ISODate }[] {
  // Long lines are folded onto the next line, which then starts with a space or tab
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/)
  const ranges: { from: ISODate; to: ISODate }[] = []
  let start: ISODate | null = null
  let end: ISODate | null = null
  let inEvent = false
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      inEvent = true
      start = end = null
    } else if (line === 'END:VEVENT') {
      if (start) ranges.push({ from: start, to: end && end > start ? end : addDays(start, 1) })
      inEvent = false
    } else if (inEvent) {
      const [name, ...rest] = line.split(':')
      const key = name.split(';')[0].toUpperCase()
      if (key === 'DTSTART') start = icsDate(rest.join(':'))
      if (key === 'DTEND') end = icsDate(rest.join(':'))
    }
  }
  const now = today()
  return ranges.filter((r) => r.to > now).sort((a, b) => a.from.localeCompare(b.from))
}

/* ---------- Airbnb → here ---------- */

export const isCalendarUrl = (url: string) => /^https:\/\/[^\s]+$/i.test(url.trim())

const running = new Map<string, Promise<SyncResult>>()
type SyncResult = { ok: true; nights: number } | { ok: false; error: string }

/** Reads one property's Airbnb calendar now and saves the nights it lists */
export function syncCalendar(slug: string): Promise<SyncResult> {
  // One read per property at a time; callers arriving meanwhile share it
  const existing = running.get(slug)
  if (existing) return existing
  const job = readAndSave(slug).finally(() => running.delete(slug))
  running.set(slug, job)
  return job
}

async function readAndSave(slug: string): Promise<SyncResult> {
  const record = (await readDb()).stays.find((s) => s.slug === slug)
  const url = record?.calendarSync?.importUrl
  if (!record || !url) return { ok: true, nights: 0 }

  let ranges: CalendarSync['ranges'] | null = null
  let error = ''
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { Accept: 'text/calendar' }, cache: 'no-store' })
    const text = await res.text()
    if (!res.ok) error = `Airbnb answered ${res.status}. Check the calendar link.`
    else if (!text.includes('BEGIN:VCALENDAR')) error = 'That link did not return a calendar. Copy the “export calendar” link from Airbnb again.'
    else ranges = parseIcs(text)
  } catch (e) {
    error = e instanceof Error && e.name === 'TimeoutError' ? 'Airbnb took too long to answer.' : 'Could not reach the calendar link.'
  }

  const at = new Date().toISOString()
  await mutate(
    (db) => {
      const s = db.stays.find((x) => x.slug === slug)
      // The link may have changed while we were reading: only save for the link we read
      if (!s?.calendarSync || s.calendarSync.importUrl !== url) return
      s.calendarSync = ranges ? { importUrl: url, ranges, syncedAt: at } : { ...s.calendarSync, syncedAt: at, error }
    },
    // Only worth a line in the activity log when something changed or went wrong
    ranges
      ? JSON.stringify(ranges) !== JSON.stringify(record.calendarSync?.ranges ?? [])
        ? { action: 'Airbnb calendar', detail: `${record.name}: ${ranges.length} booked ${ranges.length === 1 ? 'period' : 'periods'} from Airbnb` }
        : undefined
      : record.calendarSync?.error !== error
        ? { action: 'Airbnb calendar problem', detail: `${record.name}: ${error}` }
        : undefined,
  )
  return ranges ? { ok: true, nights: ranges.length } : { ok: false, error }
}

/** Reads every calendar not read in the last 30 minutes (or all of them, with `force`) */
export async function syncStaleCalendars(force = false) {
  const now = Date.now()
  const due = (await readDb()).stays.filter(
    (s) => s.calendarSync?.importUrl && (force || !s.calendarSync.syncedAt || now - Date.parse(s.calendarSync.syncedAt) > STALE_MS),
  )
  const results: Record<string, SyncResult> = {}
  for (const s of due) results[s.slug] = await syncCalendar(s.slug)
  return results
}

/* ---------- Here → Airbnb ---------- */

function calendarSecret() {
  const set = process.env.CALENDAR_SECRET?.trim() || process.env.CRON_SECRET?.trim()
  if (set) return set
  return process.env.NODE_ENV === 'production' ? null : 'insightpro-local-calendar'
}

/** The secret part of a property's calendar link; null when no secret is set on the server */
export function calendarToken(slug: string) {
  const secret = calendarSecret()
  return secret ? createHmac('sha256', secret).update(`calendar:${slug}`).digest('hex').slice(0, 32) : null
}

/** Path of the calendar Airbnb should import for this property */
export function calendarPath(slug: string) {
  const token = calendarToken(slug)
  return token ? `/calendar/${slug}/${token}.ics` : null
}

/**
 * The nights booked or blocked on this website, as an iCal file. Nights that came from Airbnb
 * (and bookings typed in as Airbnb bookings) are left out, so they don't echo back to Airbnb.
 * No guest details: just "Booked".
 */
export function exportIcs(db: Db, slug: string, holdsDates: (b: Db['bookings'][number]) => boolean) {
  const compact = (d: string) => d.replace(/-/g, '')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const events = [
    ...db.bookings.filter((b) => b.staySlug === slug && b.source !== 'airbnb' && holdsDates(b) && b.checkOut > today()).map((b) => ({ id: `booking-${b.id}`, from: b.checkIn, to: b.checkOut, title: 'Booked (InsightPro)' })),
    ...db.blocks.filter((b) => b.staySlug === slug && b.to > today()).map((b) => ({ id: `block-${b.id}`, from: b.from, to: b.to, title: 'Not available (InsightPro)' })),
  ]
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//InsightPro//Availability//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    ...events.flatMap((e) => [
      'BEGIN:VEVENT',
      `UID:${e.id}@insightpro`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.from)}`,
      `DTEND;VALUE=DATE:${compact(e.to)}`,
      `SUMMARY:${e.title}`,
      'END:VEVENT',
    ]),
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
