import type { Metadata, Viewport } from 'next'
import { DM_Serif_Display, Manrope } from 'next/font/google'
import 'lenis/dist/lenis.css'
import '../app.css'
import { Footer } from '../components/layout/Footer'
import { SiteChrome } from '../components/layout/SiteChrome'
import { site } from '../content/site'

const serif = DM_Serif_Display({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-dm-serif', display: 'swap' })
const sans = Manrope({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-manrope', display: 'swap' })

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
    <html lang="en-GB" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
        <Footer />
      </body>
    </html>
  )
}
