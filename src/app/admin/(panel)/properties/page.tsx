import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDown, ArrowUp, BedDouble, ExternalLink, Plus, Users } from 'lucide-react'
import { ActionForm, Submit } from '../../../../components/admin/ActionForm'
import { Badge, LinkButton, PageHead } from '../../../../components/admin/ui'
import { formatMoney, fromPrice } from '../../../../lib/booking'
import { today } from '../../../../lib/dates'
import { moveProperty, setPropertyStatus } from '../../../../server/actions/properties'
import { toStay } from '../../../../server/public'
import { isLive } from '../../../../server/reports'
import { readDb } from '../../../../server/store'

export const metadata: Metadata = { title: 'Properties' }

export default async function PropertiesPage() {
  const db = await readDb()
  const now = today()

  return (
    <>
      <PageHead
        title="Properties"
        intro="Add new apartments, change prices and photos, or hide one from the website. The website lists them in this order."
        actions={
          <LinkButton href="/admin/properties/new">
            <Plus className="h-4 w-4" /> Add property
          </LinkButton>
        }
      />

      {db.stays.length === 0 && (
        <div className="rounded-2xl border border-line bg-white p-10 text-center">
          <p className="text-lg font-bold text-ink">No properties yet</p>
          <div className="mt-4">
            <LinkButton href="/admin/properties/new">Add the first one</LinkButton>
          </div>
        </div>
      )}

      <ul className="space-y-3">
        {db.stays.map((s, i) => {
          const upcoming = db.bookings.filter((b) => b.staySlug === s.slug && isLive(b) && b.checkOut > now).length
          return (
            <li key={s.slug} className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-3 sm:flex-row sm:items-center">
              <Link href={`/admin/properties/${s.slug}`} className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-surface sm:h-24 sm:w-36">
                {s.cover && <img src={s.cover.src} srcSet={s.cover.srcSet} sizes="150px" alt="" className="h-full w-full object-cover" />}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/admin/properties/${s.slug}`} className="text-lg font-extrabold text-ink hover:underline">
                    {s.name}
                  </Link>
                  {s.status === 'live' ? <Badge tone="green">Live</Badge> : <Badge>Hidden</Badge>}
                  {s.policyOverride && <Badge tone="blue">Own booking rules</Badge>}
                </div>
                <p className="truncate text-sm text-text">{s.tagline}</p>
                <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-4 w-4" /> {s.guests}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="h-4 w-4" /> {s.bedrooms} bed{s.bedrooms === 1 ? '' : 's'}
                  </span>
                  <span>From {formatMoney(fromPrice(toStay(db, s)))}</span>
                  <span>
                    {upcoming} upcoming booking{upcoming === 1 ? '' : 's'}
                  </span>
                  <span>{s.gallery.length} photos</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ActionForm action={moveProperty} quiet className="flex">
                  <input type="hidden" name="slug" value={s.slug} />
                  <Submit tone="ghost" size="sm" name="dir" value="up" className={i === 0 ? 'invisible' : ''}>
                    <ArrowUp className="h-4 w-4" />
                    <span className="sr-only">Move up</span>
                  </Submit>
                  <Submit tone="ghost" size="sm" name="dir" value="down" className={i === db.stays.length - 1 ? 'invisible' : ''}>
                    <ArrowDown className="h-4 w-4" />
                    <span className="sr-only">Move down</span>
                  </Submit>
                </ActionForm>
                <ActionForm action={setPropertyStatus} quiet>
                  <input type="hidden" name="slug" value={s.slug} />
                  <input type="hidden" name="status" value={s.status === 'live' ? 'hidden' : 'live'} />
                  <Submit tone="outline" size="sm">
                    {s.status === 'live' ? 'Hide' : 'Set live'}
                  </Submit>
                </ActionForm>
                {s.status === 'live' && (
                  <a href={`/stays/${s.slug}`} target="_blank" rel="noreferrer" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink hover:bg-surface" aria-label={`View ${s.name} on the website`}>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                <LinkButton href={`/admin/properties/${s.slug}`} size="sm">
                  Edit
                </LinkButton>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
