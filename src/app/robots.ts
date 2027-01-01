import type { MetadataRoute } from 'next'

/* /robots.txt: search engines may visit the public pages, but not the admin, checkout or payment pages */
export default function robots(): MetadataRoute.Robots {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:5392').replace(/\/$/, '')
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/book/', '/pay/', '/review/', '/calendar/'] },
    sitemap: `${base}/sitemap.xml`,
  }
}
