import type { Metadata, Viewport } from 'next'
import { Bricolage_Grotesque, Fraunces, Inter } from 'next/font/google'
import '../app.css'
import { site } from '../content/site'

const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['500', '600', '700', '800'], variable: '--font-bricolage', display: 'swap' })
// The public site's headings: an editorial serif with true italics
const serif = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--font-fraunces', display: 'swap' })
// Body text everywhere; Bricolage (above) is only for the admin's headings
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

export const viewport: Viewport = { themeColor: '#f8f4ed' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={`${serif.variable} ${display.variable} ${sans.variable}`}>
      <body>
        {children}
      </body>
    </html>
  )
}
