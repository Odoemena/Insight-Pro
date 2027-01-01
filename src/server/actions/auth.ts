'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { adminPassword, createSessionToken, safeEqual, SESSION_COOKIE, SESSION_HOURS } from '../../lib/session'
import type { ActionState } from '../actionState'
import { mutate } from '../store'

/** Failed sign-ins in the last 15 minutes; after 5, sign-in pauses (per server process) */
let failures: number[] = []
const WINDOW = 15 * 60_000

export async function login(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const password = adminPassword()
  if (!password) return { error: 'Sign-in is switched off: set ADMIN_PASSWORD on the server first.' }

  failures = failures.filter((t) => t > Date.now() - WINDOW)
  if (failures.length >= 5) return { error: 'Too many attempts. Please wait 15 minutes and try again.' }

  const given = String(fd.get('password') ?? '')
  // A short pause on every attempt slows down guessing
  await new Promise((r) => setTimeout(r, 400))
  if (!safeEqual(given, password)) {
    failures.push(Date.now())
    return { error: 'That password is not right.' }
  }

  failures = []
  ;(await cookies()).set(SESSION_COOKIE, await createSessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_HOURS * 3600,
  })
  await mutate(() => undefined, { action: 'Signed in', detail: 'Admin signed in' })

  const next = String(fd.get('next') ?? '')
  // Only ever return to an admin page, never another site
  redirect(next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin')
}

export async function logout() {
  ;(await cookies()).delete(SESSION_COOKIE)
  redirect('/admin/login')
}
