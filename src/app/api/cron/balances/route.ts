import { runBalanceJob, stripeConfigured } from '../../../../server/stripe'

/*
 * The daily job that takes the balance of deposit bookings once it falls due. On Vercel it is
 * run every morning by the schedule in vercel.json, which sends `Authorization: Bearer CRON_SECRET`.
 * To run it by hand: curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/balances
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim()
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Not allowed', { status: 401 })
  if (!stripeConfigured()) return Response.json({ skipped: 'Stripe is not set up' })
  const results = await runBalanceJob()
  return Response.json({ checked: new Date().toISOString(), results })
}
