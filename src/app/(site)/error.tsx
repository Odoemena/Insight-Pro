'use client'

import { useEffect } from 'react'
import { Button, ButtonLink } from '../../components/ui/Button'
import { Container } from '../../components/ui/Container'
import { site } from '../../content/site'

/* Shown instead of a page that failed to load (for example, the database could not be reached).
   The header and footer stay, so guests are never left on a bare error screen. */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error])
  return (
    <Container className="flex flex-col items-center py-24 text-center">
      <p className="text-sm font-bold text-coral">Something went wrong</p>
      <h1 className="mt-2 text-4xl font-extrabold">This page didn’t load</h1>
      <p className="mt-3 max-w-md text-lg text-text">
        It’s usually a brief hiccup on our side. Please try again in a moment. If it keeps happening, email us at{' '}
        <a href={`mailto:${site.email}`} className="font-semibold text-ink underline">
          {site.email}
        </a>
        .
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="book" onClick={() => retry()}>
          Try again
        </Button>
        <ButtonLink to="/" variant="outline">
          Go to the home page
        </ButtonLink>
      </div>
    </Container>
  )
}
