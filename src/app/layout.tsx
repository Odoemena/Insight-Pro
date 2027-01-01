import type { Metadata, Viewport } from 'next'
import { Fraunces, Inter } from 'next/font/google'
import '../app.css'
import { site } from '../content/site'

// The public site's headings: an editorial serif with true italics
const serif = Fraunces({ subsets: ['latin'], style: ['normal', 'italic'], axes: ['opsz'], variable: '--font-fraunces', display: 'swap' })
// Body text everywhere; Fraunces (above) is for headings on the site and in the admin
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
    <html lang="en-GB" className={`${serif.variable} ${sans.variable}`}>
      <body>
        {children}
      </body>
    </html>
  )
}
