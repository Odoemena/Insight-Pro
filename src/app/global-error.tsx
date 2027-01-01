'use client'

import '../app.css'
import { site } from '../content/site'

/* Last resort, when even the site's frame fails to load: a plain page in the site's colours */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en-GB">
      <body className="flex min-h-screen items-center justify-center bg-page p-6 text-center font-sans text-text">
        <title>{`Something went wrong | ${site.name}`}</title>
        <main>
          <p className="text-sm font-bold text-coral">{site.name}</p>
          <h1 className="mt-2 text-4xl font-extrabold text-ink">Something went wrong</h1>
          <p className="mx-auto mt-3 max-w-md text-lg">
            Please try again in a moment. If it keeps happening, email us at{' '}
            <a href={`mailto:${site.email}`} className="font-semibold text-ink underline">
              {site.email}
            </a>
            .
          </p>
          <button type="button" onClick={() => retry()} className="mt-8 rounded-full bg-coral px-6 py-3 font-bold text-white hover:bg-coral-hover">
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
