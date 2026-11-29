import type { Metadata } from 'next'
import { Mail, Phone } from 'lucide-react'
import { ActionForm, Submit } from '../../../../components/admin/ActionForm'
import { Badge, Card, FilterTabs, formatWhen, PageHead, btn } from '../../../../components/admin/ui'
import { site } from '../../../../content/site'
import { setMessageStatus } from '../../../../server/actions/manage'
import { readDb } from '../../../../server/store'

export const metadata: Metadata = { title: 'Messages' }

type Props = { searchParams: Promise<{ status?: string }> }

export default async function MessagesPage({ searchParams }: Props) {
  const { status = 'inbox' } = await searchParams
  const db = await readDb()
  const inInbox = (s: string) => s !== 'archived'
  const rows = db.messages.filter((m) => (status === 'archived' ? m.status === 'archived' : inInbox(m.status)))

  return (
    <>
      <PageHead title="Messages" intro="Messages sent through the contact form on the website." />
      <FilterTabs
        items={[
          { value: 'inbox', label: 'Inbox', count: db.messages.filter((m) => inInbox(m.status)).length },
          { value: 'archived', label: 'Archived', count: db.messages.filter((m) => m.status === 'archived').length },
        ]}
        current={status}
        base={(v) => `/admin/messages?status=${v}`}
      />
      {rows.length === 0 && <div className="rounded-2xl border border-line bg-white p-10 text-center text-muted">No messages here.</div>}
      <ul className="space-y-4">
        {rows.map((m) => (
          <li key={m.id}>
            <Card className={m.status === 'new' ? 'border-ink' : ''}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-ink">
                    {m.name} {m.status === 'new' && <Badge tone="amber">New</Badge>}
                  </p>
                  <p className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-text">
                    <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 hover:underline">
                      <Mail className="h-3.5 w-3.5 text-muted" /> {m.email}
                    </a>
                    {m.phone && (
                      <a href={`tel:${m.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-1.5 hover:underline">
                        <Phone className="h-3.5 w-3.5 text-muted" /> {m.phone}
                      </a>
                    )}
                  </p>
                </div>
                <div className="text-right text-xs text-muted">
                  <p>{formatWhen(m.createdAt)}</p>
                  <p>About: {m.stay}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-text">{m.message}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Your message to ${site.name}`)}`} className={btn('primary', 'sm')}>
                  Reply by email
                </a>
                <ActionForm action={setMessageStatus} quiet className="flex flex-wrap gap-2">
                  <input type="hidden" name="id" value={m.id} />
                  {m.status === 'new' && (
                    <Submit tone="outline" size="sm" name="status" value="read">
                      Mark as read
                    </Submit>
                  )}
                  {m.status !== 'new' && m.status !== 'archived' && (
                    <Submit tone="outline" size="sm" name="status" value="new">
                      Mark as unread
                    </Submit>
                  )}
                  {m.status === 'archived' ? (
                    <Submit tone="outline" size="sm" name="status" value="read">
                      Move to inbox
                    </Submit>
                  ) : (
                    <Submit tone="outline" size="sm" name="status" value="archived">
                      Archive
                    </Submit>
                  )}
                </ActionForm>
                <ActionForm action={setMessageStatus} confirm="Delete this message?" quiet>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="status" value="delete" />
                  <Submit tone="ghost" size="sm" className="text-danger">
                    Delete
                  </Submit>
                </ActionForm>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  )
}
