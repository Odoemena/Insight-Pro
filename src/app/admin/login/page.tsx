import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { LoginForm } from '../../../components/admin/LoginForm'
import { site } from '../../../content/site'
import { adminPassword } from '../../../lib/session'
import { isAdmin } from '../../../server/auth'

export const metadata: Metadata = { title: 'Sign in' }

type Props = { searchParams: Promise<{ next?: string }> }

export default async function LoginPage({ searchParams }: Props) {
  if (await isAdmin()) redirect('/admin')
  const { next } = await searchParams
  const usingDevPassword = !process.env.ADMIN_PASSWORD && adminPassword() !== null

  return (
    <div className="flex min-h-dvh items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-coral font-display text-lg font-extrabold text-ink">{site.name.slice(0, 1)}</span>
          <span className="font-display text-xl font-extrabold text-ink">{site.name} admin</span>
        </div>
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h1 className="text-2xl font-extrabold">Sign in</h1>
          <p className="mt-1 text-sm text-text">Manage bookings, properties and settings.</p>
          <LoginForm next={next ?? ''} disabled={adminPassword() === null} />
        </div>
        {usingDevPassword && (
          <p className="mt-4 rounded-xl bg-coral-tint px-4 py-3 text-sm text-ink">
            Developing locally: the password is <b>admin</b>. Set <code>ADMIN_PASSWORD</code> in <code>.env.local</code> to change it. On the live site sign-in stays off until it is set.
          </p>
        )}
      </div>
    </div>
  )
}
