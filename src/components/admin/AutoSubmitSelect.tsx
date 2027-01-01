'use client'

import type { ComponentProps } from 'react'

/** A plain <select> inside a GET form that applies its choice straight away, without pressing Search */
export function AutoSubmitSelect(props: ComponentProps<'select'>) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />
}
