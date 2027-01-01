import type { MetadataRoute } from 'next'
import { policies } from '../content/pages'
import { getStays } from '../server/public'

/* /sitemap.xml: every public page, including each live apartment, for search engines */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:5392').replace(/\/$/, '')
  const stays = await getStays()
  const page = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' | 'monthly' = 'monthly') => ({ url: `${base}${path}`, priority, changeFrequency })
  return [
    page('/', 1, 'weekly'),
    page('/stays', 0.9, 'daily'),
    ...stays.map((s) => page(`/stays/${s.slug}`, 0.9, 'daily')),
    page('/about', 0.5),
    page('/contact', 0.5),
    page('/faqs', 0.5),
    ...Object.keys(policies).map((doc) => page(`/policies/${doc}`, 0.2)),
  ]
}
