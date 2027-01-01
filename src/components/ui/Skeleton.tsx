/*
 * Grey placeholder shapes shown while a page loads (see the loading.tsx files). They take the
 * site's own colours from the theme, and stop pulsing for people who turn motion off.
 */
export function Bone({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`rounded-full bg-line motion-safe:animate-pulse ${className}`} />
}

/** Wraps a loading screen: announced once to screen readers, hidden from them otherwise */
export function LoadingScreen({ label, children, className = '' }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}
