import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { isValidSessionToken, SESSION_COOKIE } from '../lib/session'

/** True when this request comes from a signed-in admin */
export async function isAdmin() {
  return isValidSessionToken((await cookies()).get(SESSION_COOKIE)?.value)
}

/**
 * Call first in every admin page and action. Server actions can be called directly with a
 * POST, so the proxy alone is not enough.
 */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect('/admin/login')
}
