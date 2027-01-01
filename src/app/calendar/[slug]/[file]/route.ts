import { timingSafeEqual } from 'node:crypto'
import { calendarToken, exportIcs } from '../../../../server/calendarSync'
import { holdsDates } from '../../../../server/public'
import { readDb } from '../../../../server/store'

/*
 * /calendar/<slug>/<token>.ics: the nights booked or blocked on this website, for Airbnb's
 * "import calendar". Only works with the right token (shown on the property's admin page).
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await params
  const expected = calendarToken(slug)
  const given = file.replace(/\.ics$/i, '')
  const ok = expected && given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected))
  if (!ok) return new Response('Not found', { status: 404 })
  const db = await readDb()
  if (!db.stays.some((s) => s.slug === slug)) return new Response('Not found', { status: 404 })
  return new Response(exportIcs(db, slug, holdsDates), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' },
  })
}
