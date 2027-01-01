'use client'

import { login } from '../../server/actions/auth'
import { ActionForm, Submit } from './ActionForm'
import { inputClass } from './ui'

export function LoginForm({ next, disabled }: { next: string; disabled: boolean }) {
  return (
    <ActionForm action={login} className="mt-6 space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="mb-1.5 block text-sm font-bold text-ink">Password</span>
        <input name="password" type="password" required autoFocus autoComplete="current-password" disabled={disabled} className={inputClass} />
      </label>
      <Submit className="w-full">Sign in</Submit>
      {disabled && <p className="text-sm text-danger">Sign-in is off until ADMIN_PASSWORD is set on the server.</p>}
    </ActionForm>
  )
}
