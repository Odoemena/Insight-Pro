import type { Booking, Stay } from '../types'
import { site } from '../content/site'
import { addDays } from './dates'

/*
 * "Add to calendar" for a confirmed booking: a Google Calendar link, and an .ics file that
 * Apple Calendar and Outlook open. The stay is an all-day event from check-in to check-out.
 */

const compact = (iso: string) => iso.replace(/-/g, '')

function details(b: Booking, stay: Pick<Stay, 'name' | 'area' | 'policy'> | undefined) {
  const name = stay?.name ?? b.staySlug
  const lines = [
    `Booking ${b.ref} at ${name}.`,
    stay?.policy && `Check-in from ${stay.policy.checkInFrom}, check-out by ${stay.policy.checkOutBy}.`,
    'Your arrival guide with the address and door code comes by email about 3 days before you arrive (straight away for last-minute bookings).',
    `Questions: ${site.email}`,
  ]
  return {
    title: `${name} · ${site.name}`,
    body: lines.filter(Boolean).join('\n'),
    location: stay?.area ? `${stay.area}, Birmingham` : 'Birmingham',
    // All-day events end the day after the last day shown, so the stay covers check-out day too
    start: compact(b.checkIn),
    end: compact(addDays(b.checkOut, 1)),
  }
}

export function googleCalendarUrl(b: Booking, stay?: Pick<Stay, 'name' | 'area' | 'policy'>) {
  const e = details(b, stay)
  const q = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${e.start}/${e.end}`, details: e.body, location: e.location })
  return `https://calendar.google.com/calendar/render?${q}`
}

/** Text in an .ics file: commas, semicolons, backslashes and line breaks are escaped */
const icsText = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

export function icsFile(b: Booking, stay?: Pick<Stay, 'name' | 'area' | 'policy'>) {
  const e = details(b, stay)
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    `PRODID:-//${site.name}//Bookings//EN`,
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${b.id}@insightpro`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${e.start}`,
    `DTEND;VALUE=DATE:${e.end}`,
    `SUMMARY:${icsText(e.title)}`,
    `DESCRIPTION:${icsText(e.body)}`,
    `LOCATION:${icsText(e.location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
