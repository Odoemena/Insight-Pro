import { icsFile } from '../../../../../../lib/calendar'
import { getStay } from '../../../../../../server/public'
import { readDb } from '../../../../../../server/store'

/*
 * The booking as an .ics calendar file, for the "Add to calendar" link on the confirmation page.
 * Found by its Stripe checkout id (only the guest who paid has it), and only once it is paid.
 */
export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get('session_id') ?? ''
  if (!sessionId.startsWith('cs_')) return new Response('Not found', { status: 404 })
  const booking = (await readDb()).bookings.find((b) => b.stripe?.sessionId === sessionId && b.paid > 0)
  if (!booking) return new Response('Not found', { status: 404 })
  const stay = await getStay(booking.staySlug)
  return new Response(icsFile(booking, stay), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${booking.ref}.ics"`,
      'Cache-Control': 'private, no-store',
    },
  })
}
