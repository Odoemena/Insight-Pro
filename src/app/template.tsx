/**
 * Each page settles in gently as it arrives. A template remounts on every navigation, so the
 * CSS animation replays; it runs without waiting for JavaScript, so the first view is never held back.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>
}
