'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

/*
 * While a payment is still being confirmed, quietly reloads the page's data every few seconds,
 * so the guest sees "You're booked" without refreshing. Gives up after about two minutes and
 * shows `fallback` instead.
 */
export function AutoRefresh({ everyMs = 3000, tries = 40, fallback }: { everyMs?: number; tries?: number; fallback: React.ReactNode }) {
  const router = useRouter()
  const [left, setLeft] = useState(tries)
  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => {
      router.refresh()
      setLeft((n) => n - 1)
    }, everyMs)
    return () => clearTimeout(t)
  }, [left, everyMs, router])
  return left > 0 ? <p className="mt-3 text-text">This usually takes a few seconds. This page updates by itself.</p> : <>{fallback}</>
}
