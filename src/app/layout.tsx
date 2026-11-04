import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Inter } from 'next/font/google'
import '../app.css'
import { Footer } from '../components/layout/Footer'
import { SiteChrome } from '../components/layout/SiteChrome'
import { site } from '../content/site'

const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-bricolage', display: 'swap' })
const sans = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter', display: 'swap' })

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

export const viewport: Viewport = { themeColor: '#fffaf5' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${sans.variable}`}>
      <body>
        <SiteChrome>{children}</SiteChrome>
        <Footer />
      </body>
    </html>
  )
}
