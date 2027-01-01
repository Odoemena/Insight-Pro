import { MessageCircle, Reply } from 'lucide-react'
import Link from 'next/link'
import type { Settings } from '../../types'

/*
 * "Meet your host": a friendly face and a few words, set in admin Settings. Shows nothing
 * until a host name is added there.
 */
export function HostCard({ settings, className = '' }: { settings: Settings; className?: string }) {
  const host = settings.host
  if (!host?.name) return null
  const { replyTime, whatsapp } = settings.business
  return (
    <div className={`flex flex-col gap-5 rounded-3xl border border-line bg-white p-6 sm:flex-row sm:items-start sm:p-8 ${className}`}>
      {host.photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={host.photo} alt={`${host.name}, your host`} width={96} height={96} loading="lazy" className="h-24 w-24 shrink-0 rounded-full object-cover" />
      ) : (
        <span aria-hidden className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-ink font-display text-4xl font-extrabold text-brass-light">
          {host.name.charAt(0).toUpperCase()}
        </span>
      )}
      <div className="min-w-0">
        <p className="text-sm font-bold tracking-wide text-muted uppercase">Your host</p>
        <h3 className="mt-0.5 text-2xl font-extrabold">{host.name}</h3>
        {host.intro && <p className="mt-2 leading-relaxed text-text">{host.intro}</p>}
        {replyTime && (
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-ink">
            <Reply className="h-4 w-4 text-coral" /> Usually replies {replyTime}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
          <Link href="/contact" className="inline-flex h-10 items-center rounded-full border border-line-strong px-4 text-ink hover:bg-surface">
            Message {host.name}
          </Link>
          {whatsapp && (
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-line-strong px-4 text-ink hover:bg-surface">
              <MessageCircle className="h-4 w-4" /> WhatsApp
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
