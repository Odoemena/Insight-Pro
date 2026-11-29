'use client'

import { createContext, startTransition, useActionState, useContext, useEffect, useRef, type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import type { ActionState } from '../../server/actionState'
import { btn, type BtnTone } from './ui'

type Props = {
  action: (prev: ActionState, data: FormData) => Promise<ActionState>
  children: ReactNode
  className?: string
  /** Ask before sending, e.g. "Delete this property?" */
  confirm?: string
  /** Clear the fields after a successful save */
  resetOnSuccess?: boolean
  /** Hide the "Saved" note (for small inline buttons) */
  quiet?: boolean
}

const Pending = createContext<{ pending: boolean; clicked: string | null }>({ pending: false, clicked: null })

/**
 * A form that sends to a server action and shows what came back: an error under the form,
 * or a short "Saved" note. It sends the form itself (rather than through the `action` prop)
 * so that what was typed stays in place when the server sends back an error.
 */
export function ActionForm({ action, children, className = '', confirm, resetOnSuccess, quiet }: Props) {
  const [state, formAction, pending] = useActionState(action, {})
  const form = useRef<HTMLFormElement>(null)
  const clicked = useRef<string | null>(null)

  useEffect(() => {
    if (state.ok && resetOnSuccess) form.current?.reset()
  }, [state, resetOnSuccess])

  return (
    <Pending.Provider value={{ pending, clicked: clicked.current }}>
      <form
        ref={form}
        className={className}
        onSubmit={(e) => {
          e.preventDefault()
          if (pending) return
          if (confirm && !window.confirm(confirm)) return
          const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null
          clicked.current = submitter ? `${submitter.name}=${submitter.value}` : null
          const data = new FormData(e.currentTarget, submitter)
          startTransition(() => formAction(data))
        }}
      >
        {children}
        {!(quiet && state.ok) && <Feedback state={state} />}
      </form>
    </Pending.Provider>
  )
}

export function Feedback({ state }: { state: ActionState }) {
  if (state.error)
    return (
      <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-danger">
        {state.error}
      </p>
    )
  if (state.ok && state.message)
    return (
      <p role="status" className="mt-3 rounded-xl bg-ok-tint px-3.5 py-2.5 text-sm font-semibold text-ok">
        {state.message}
      </p>
    )
  return null
}

/** A submit button that shows a spinner while its form is sending */
export function Submit({ children, tone = 'primary', size = 'md', className = '', name, value }: { children: ReactNode; tone?: BtnTone; size?: 'sm' | 'md'; className?: string; name?: string; value?: string }) {
  const { pending, clicked } = useContext(Pending)
  // With several buttons in one form, only the one pressed spins
  const mine = pending && (!name || clicked === `${name}=${value}`)
  return (
    <button type="submit" name={name} value={value} disabled={pending} className={`${btn(tone, size)} ${className}`}>
      {mine && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}
