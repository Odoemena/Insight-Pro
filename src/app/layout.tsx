import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import '../app.css'
import { Footer } from '../components/layout/Footer'
import { SiteChrome } from '../components/layout/SiteChrome'
import { site } from '../content/site'

const sans = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-jakarta', display: 'swap' })

export const metadata: Metadata = {
  // TODO: switch to the real domain once it is bought
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:5392'),
  title: {
    default: `${site.name} | Serviced apartments in Birmingham’s Jewellery Quarter`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  icons: { icon: '/favicon.png', apple: '/apple-touch-icon.png' },
  openGraph: {
    siteName: site.name,
    locale: 'en_GB',
    type: 'website',
    images: ['/stays/the-loft/02@1200.webp'],
  },
}

export const viewport: Viewport = { themeColor: '#101b37' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={sans.variable}>
      <body>
        <SiteChrome>{children}</SiteChrome>
        <Footer />
      </body>
    </html>
  )
}
