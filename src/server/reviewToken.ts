import { timingSafeEqual } from 'node:crypto'

/** True when `token` is this booking's review secret (compared in constant time) */
export function reviewTokenMatches(expected: string | undefined, token: string | undefined) {
  if (!expected || !token || expected.length !== token.length) return false
  return timingSafeEqual(Buffer.from(expected), Buffer.from(token))
}
