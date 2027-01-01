'use client'

import { Analytics } from '@vercel/analytics/next'
import { track } from '@vercel/analytics'
import { useEffect } from 'react'

/*
 * Visitor numbers with Vercel Web Analytics: no cookies, no personal data, so no cookie banner
 * is needed. Only on the public site (not the admin). Search details are kept so the funnel
 * shows (apartments › apartment › booking form › paid), but secret codes in payment, review
 * and confirmation links are removed before anything is sent. Turn it on in the Vercel
 * project under Analytics; it does nothing on this computer.
 */
const PRIVATE_PARAMS = ['t', 'session_id']

export function SiteAnalytics() {
  return (
    <Analytics
      beforeSend={(event) => {
        const url = new URL(event.url)
        if (url.pathname.startsWith('/admin')) return null
        for (const p of PRIVATE_PARAMS) url.searchParams.delete(p)
        return { ...event, url: url.toString() }
      }}
    />
  )
}

/** Records a funnel step once when shown, e.g. "Booking paid" on the confirmation page */
export function TrackEvent({ name, data }: { name: string; data?: Record<string, string | number> }) {
  useEffect(() => {
    track(name, data)
    // Once per page view
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return null
}
