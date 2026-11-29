import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Copy, ExternalLink } from 'lucide-react'
import { ActionForm, Submit } from '../../../../../components/admin/ActionForm'
import { PropertyEditor } from '../../../../../components/admin/PropertyEditor'
import { btn, PageHead } from '../../../../../components/admin/ui'
import { deleteProperty, duplicateProperty } from '../../../../../server/actions/properties'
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
