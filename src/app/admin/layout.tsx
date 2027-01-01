import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false },
}

/* `data-admin` keeps the admin in its own working colours and font (see app.css), whatever the public site looks like */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-admin className="contents">
      {children}
    </div>
  )
}
