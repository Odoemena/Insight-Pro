import { NextResponse, type NextRequest } from 'next/server'
import { isValidSessionToken, SESSION_COOKIE } from './lib/session'

/*
 * Sends anyone who is not signed in to the admin sign-in page. This is only the first check:
 * every admin page and action checks the session again on the server.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (pathname === '/admin/login') return NextResponse.next()
  if (await isValidSessionToken(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next()
  const login = new URL('/admin/login', request.url)
  if (pathname !== '/admin') login.searchParams.set('next', pathname + search)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
}
