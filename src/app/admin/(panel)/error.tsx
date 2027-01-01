'use client'

import { useEffect } from 'react'
import { Button } from '../../../components/ui/Button'

/* Shown in place of an admin page that failed to load; the menu stays so you can carry on */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error])
  return (
    <div className="rounded-2xl border border-line bg-white p-10 text-center">
      <p className="text-xl font-extrabold text-ink">This page didn’t load</p>
      <p className="mt-2 text-text">Usually a brief problem reaching the database. Try again in a moment.</p>
      <div className="mt-6">
        <Button onClick={() => retry()}>Try again</Button>
      </div>
    </div>
  )
}
