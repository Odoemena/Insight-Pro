/*
 * The admin's signed-in cookie: "<expiry ms>.<signature>". Signed with HMAC-SHA256 using Web
 * Crypto, so the same check runs in the proxy and on the server.
 */

export const SESSION_COOKIE = 'ip_admin'
export const SESSION_HOURS = 12

const encoder = new TextEncoder()

const isProduction = () => process.env.NODE_ENV === 'production'

/** The admin password: ADMIN_PASSWORD, or "admin" while developing. Null means sign-in is off. */
export function adminPassword(): string | null {
  const set = process.env.ADMIN_PASSWORD
  if (set) return set
  return isProduction() ? null : 'admin'
}

function secret() {
  return process.env.ADMIN_SECRET || `${adminPassword() ?? 'signed-out'}::insightpro-admin`
}

async function sign(value: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const mac = await crypto.subtle.sign('HMAC', key, encoder.encode(value))
  return Array.from(new Uint8Array(mac), (b) => b.toString(16).padStart(2, '0')).join('')
}

/** Same result for equal strings, taking the same time whatever they contain */
export function safeEqual(a: string, b: string) {
  const x = encoder.encode(a)
  const y = encoder.encode(b)
  let diff = x.length ^ y.length
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0)
  return diff === 0
}

export async function createSessionToken() {
  const expires = String(Date.now() + SESSION_HOURS * 3_600_000)
  return `${expires}.${await sign(expires)}`
}

export async function isValidSessionToken(token: string | undefined) {
  if (!token || !adminPassword()) return false
  const [expires, mac] = token.split('.')
  if (!expires || !mac || Number(expires) < Date.now()) return false
  return safeEqual(mac, await sign(expires))
}
