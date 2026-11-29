import type Stripe from 'stripe'
import { releaseSession, settleSession, stripe } from '../../../../server/stripe'

/*
 * Stripe tells the site here when a payment page is paid or runs out. Locally, forward events
 * with the Stripe CLI:
 *   stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.expired --forward-to localhost:5392/api/stripe/webhook
 * On the live site, add this address as a webhook endpoint in the Stripe Dashboard.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!secret) return new Response('Webhook secret not set', { status: 500 })

  let event: Stripe.Event
  try {
    // The raw body, exactly as sent, is needed to check Stripe's signature
    event = stripe().webhooks.constructEvent(await request.text(), request.headers.get('stripe-signature') ?? '', secret)
  } catch {
    return new Response('Bad signature', { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
      await settleSession(event.data.object.id)
      break
    case 'checkout.session.expired':
      await releaseSession(event.data.object.id, event.data.object.metadata?.bookingId)
      break
  }
  return Response.json({ received: true })
}
