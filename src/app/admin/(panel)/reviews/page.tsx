import type { Metadata } from 'next'
import { ActionForm, Submit } from '../../../../components/admin/ActionForm'
import { Badge, Card, FilterTabs, Input, NativeSelect, PageHead, Textarea } from '../../../../components/admin/ui'
import { Stars } from '../../../../components/ui/Stars'
import { formatDate } from '../../../../lib/dates'
import { addReview, deleteReview, updateReview } from '../../../../server/actions/manage'
import { readDb } from '../../../../server/store'
import type { ReviewStatus } from '../../../../types'

export const metadata: Metadata = { title: 'Reviews' }

type Props = { searchParams: Promise<{ status?: string }> }

const tone: Record<ReviewStatus, 'amber' | 'green' | 'grey'> = { pending: 'amber', published: 'green', hidden: 'grey' }

export default async function ReviewsPage({ searchParams }: Props) {
  const { status = 'all' } = await searchParams
  const db = await readDb()
  const stayName = (slug: string) => db.stays.find((s) => s.slug === slug)?.name ?? slug
  const rows = db.reviews.filter((r) => status === 'all' || r.status === status)
  const count = (s: string) => db.reviews.filter((r) => s === 'all' || r.status === s).length

  return (
    <>
      <PageHead title="Reviews" intro="Guest reviews shown on each apartment page. Only published reviews appear on the website." />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px] xl:items-start">
        <div>
          <FilterTabs
            items={['all', 'pending', 'published', 'hidden'].map((v) => ({ value: v, label: v === 'all' ? 'All' : v[0].toUpperCase() + v.slice(1), count: count(v) }))}
            current={status}
            base={(v) => `/admin/reviews?status=${v}`}
          />
          {rows.length === 0 && <div className="rounded-2xl border border-line bg-white p-10 text-center text-muted">No reviews here yet.</div>}
          <ul className="space-y-4">
            {rows.map((r) => (
              <li key={r.id}>
                <Card>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-ink">
                        {r.name} <span className="font-normal text-muted">· {stayName(r.staySlug)}</span>
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <Stars score={r.rating} size="h-4 w-4" />
                        {r.stayedOn && <span className="text-xs text-muted">Stayed {formatDate(r.stayedOn)}</span>}
                      </div>
                    </div>
                    <Badge tone={tone[r.status]}>{r.status}</Badge>
                  </div>
                  {r.title && <p className="mt-3 font-semibold text-ink">{r.title}</p>}
                  <p className="mt-1 text-sm leading-relaxed text-text">{r.body}</p>

                  <ActionForm action={updateReview} className="mt-4 border-t border-line pt-4">
                    <input type="hidden" name="id" value={r.id} />
                    <Textarea label="Your public reply" name="reply" rows={2} defaultValue={r.reply} placeholder="Optional. Shown under the review." />
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Submit size="sm" name="status" value={r.status}>
                        Save reply
                      </Submit>
                      {r.status !== 'published' && (
                        <Submit tone="amber" size="sm" name="status" value="published">
                          Publish
                        </Submit>
                      )}
                      {r.status !== 'hidden' && (
                        <Submit tone="outline" size="sm" name="status" value="hidden">
                          Hide
                        </Submit>
                      )}
                    </div>
                  </ActionForm>
                  <ActionForm action={deleteReview} confirm="Delete this review?" quiet className="mt-2">
                    <input type="hidden" name="id" value={r.id} />
                    <Submit tone="ghost" size="sm" className="text-danger">
                      Delete
                    </Submit>
                  </ActionForm>
                </Card>
              </li>
            ))}
          </ul>
        </div>

        <Card title="Add a review" className="xl:sticky xl:top-8">
          <p className="mb-4 text-sm text-text">For reviews guests send by email or leave after a direct stay. Only add real reviews, with the guest’s permission.</p>
          <ActionForm action={addReview} resetOnSuccess className="space-y-4">
            <NativeSelect label="Property" name="staySlug" options={db.stays.map((s) => ({ value: s.slug, label: s.name }))} />
            <div className="grid grid-cols-[1fr_100px] gap-3">
              <Input label="Guest name" name="name" required placeholder="e.g. Sarah" />
              <NativeSelect label="Stars" name="rating" defaultValue="5" options={['5', '4', '3', '2', '1']} />
            </div>
            <Input label="Title" name="title" placeholder="Optional" />
            <Textarea label="Review" name="body" required rows={4} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Stayed on" name="stayedOn" type="date" />
              <NativeSelect
                label="Status"
                name="status"
                options={[
                  { value: 'published', label: 'Published' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'hidden', label: 'Hidden' },
                ]}
              />
            </div>
            <Submit>Add review</Submit>
          </ActionForm>
        </Card>
      </div>
    </>
  )
}
