import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { Copy, ExternalLink } from 'lucide-react'
import { ActionForm, Submit } from '../../../../../components/admin/ActionForm'
import { PropertyEditor } from '../../../../../components/admin/PropertyEditor'
import { btn, Card, formatWhen, PageHead } from '../../../../../components/admin/ui'
import { formatDate } from '../../../../../lib/dates'
import { deleteProperty, duplicateProperty, syncCalendarNow } from '../../../../../server/actions/properties'
import { calendarPath } from '../../../../../server/calendarSync'
import { readDb } from '../../../../../server/store'

export const metadata: Metadata = { title: 'Edit property' }

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> }

export default async function EditPropertyPage({ params, searchParams }: Props) {
  const { slug } = await params
  const { saved } = await searchParams
  const db = await readDb()
  const record = db.stays.find((s) => s.slug === slug)
  if (!record) notFound()
  const bookingCount = db.bookings.filter((b) => b.staySlug === slug).length
  const h = await headers()
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? `${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`
  const exportPath = calendarPath(record.slug)
  const sync = record.calendarSync

  return (
    <>
      <PageHead
        title={record.name}
        intro={record.status === 'live' ? 'Live on the website. Changes show as soon as you save.' : 'Hidden from guests. Set it live under “The basics” when it is ready.'}
        back={{ href: '/admin/properties', label: 'Properties' }}
        actions={
          <>
            {record.status === 'live' && (
              <a href={`/stays/${record.slug}`} target="_blank" rel="noreferrer" className={btn('outline')}>
                <ExternalLink className="h-4 w-4" /> View on website
              </a>
            )}
            <ActionForm action={duplicateProperty}>
              <input type="hidden" name="slug" value={record.slug} />
              <Submit tone="outline">
                <Copy className="h-4 w-4" /> Duplicate
              </Submit>
            </ActionForm>
          </>
        }
      />
      {saved && <p className="mb-6 rounded-xl bg-ok-tint px-4 py-3 text-sm font-semibold text-ok">Saved.</p>}

      {/* A fresh editor for each property, so nothing carries over between them */}
      <PropertyEditor key={record.slug} record={record} defaults={db.settings.policy} />

      <Card title="Calendar sync with Airbnb" className="mb-6">
        <div className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="font-sans text-sm font-bold tracking-normal text-ink">Airbnb → this website</h3>
            {sync ? (
              <>
                <p className="mt-1 text-sm text-text">
                  {sync.syncedAt ? `Last read ${formatWhen(sync.syncedAt)}. ` : 'Not read yet. '}
                  {sync.ranges.length
                    ? `${sync.ranges.length} booked ${sync.ranges.length === 1 ? 'period' : 'periods'} on Airbnb, closed here: ${sync.ranges
                        .slice(0, 4)
                        .map((r) => `${formatDate(r.from)}–${formatDate(r.to)}`)
                        .join(', ')}${sync.ranges.length > 4 ? ', …' : ''}.`
                    : 'No upcoming Airbnb bookings.'}
                </p>
                {sync.error && <p className="mt-2 rounded-xl bg-danger/10 px-3.5 py-2.5 text-sm text-danger">{sync.error}</p>}
                <ActionForm action={syncCalendarNow} className="mt-3">
                  <input type="hidden" name="slug" value={record.slug} />
                  <Submit size="sm" tone="outline">
                    Sync now
                  </Submit>
                </ActionForm>
              </>
            ) : (
              <p className="mt-1 text-sm text-text">Add the Airbnb calendar link in the editor above and save.</p>
            )}
            <p className="mt-2 text-xs text-muted">Read automatically every 30 minutes while people use the site, and always just before a guest pays.</p>
          </div>
          <div>
            <h3 className="font-sans text-sm font-bold tracking-normal text-ink">This website → Airbnb</h3>
            {exportPath ? (
              <>
                <p className="mt-1 text-sm text-text">
                  On Airbnb, open this listing’s Availability › Connect calendars › Import calendar, and paste this link. Airbnb then closes the nights booked or blocked here.
                </p>
                <input readOnly value={`${origin}${exportPath}`} className="mt-2 w-full rounded-xl border border-line bg-surface px-3 py-2 font-mono text-xs text-ink" aria-label="Calendar link for Airbnb" />
                <p className="mt-2 text-xs text-muted">Keep this link private. Airbnb can only read it once the website is live on its real address.</p>
              </>
            ) : (
              <p className="mt-1 text-sm text-danger">Set CALENDAR_SECRET (or CRON_SECRET) on the server to get this link.</p>
            )}
          </div>
        </div>
      </Card>

      <div className="mb-20 rounded-2xl border border-red-200 bg-white p-5">
        <h2 className="font-sans text-base font-bold tracking-normal text-danger">Delete this property</h2>
        <p className="mt-1 text-sm text-text">
          {bookingCount
            ? `It has ${bookingCount} booking${bookingCount === 1 ? '' : 's'}, so it cannot be deleted. Hide it instead to take it off the website.`
            : 'This removes it with its reviews and blocked dates. It cannot be undone.'}
        </p>
        {!bookingCount && (
          <ActionForm action={deleteProperty} confirm={`Delete ${record.name} for good?`} className="mt-3">
            <input type="hidden" name="slug" value={record.slug} />
            <Submit tone="danger">Delete property</Submit>
          </ActionForm>
        )}
      </div>
    </>
  )
}
