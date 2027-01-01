import { syncStaleCalendars } from '../../../../server/calendarSync'
import { requestDueReviews, sendDueArrivalGuides } from '../../../../server/jobs'
import { runBalanceJob, stripeConfigured } from '../../../../server/stripe'

/*
 * The daily job, run every morning by the schedule in vercel.json (which sends
 * `Authorization: Bearer CRON_SECRET`). In order:
 *   1. read every Airbnb calendar;
 *   2. take deposit balances that have fallen due;
 *   3. email arrival guides due in the next 3 days;
 *   4. ask yesterday's guests for a review.
 * Each step runs even if an earlier one fails. To run it by hand:
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/daily
 */
export const maxDuration = 60

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Not allowed', { status: 401 })
  const step = async (fn: () => Promise<unknown>) => {
    try {
      return await fn()
    } catch (e) {
      console.error('Daily job step failed', e)
      return { error: e instanceof Error ? e.message : String(e) }
    }
  }
  return Response.json({
    ran: new Date().toISOString(),
    calendars: await step(() => syncStaleCalendars(true)),
    balances: stripeConfigured() ? await step(runBalanceJob) : 'Stripe is not set up',
    arrivalGuides: await step(sendDueArrivalGuides),
    reviewRequests: await step(requestDueReviews),
  })
}
