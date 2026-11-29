import type { Metadata } from 'next'
import { Download } from 'lucide-react'
import { ActionForm, Submit } from '../../../../components/admin/ActionForm'
import { Badge, btn, Card, formatWhen, Input, PageHead, Table, td } from '../../../../components/admin/ui'
import { addSubscriber, updateSubscriber } from '../../../../server/actions/manage'
import { readDb } from '../../../../server/store'

export const metadata: Metadata = { title: 'Subscribers' }

export default async function SubscribersPage() {
  const db = await readDb()
  const active = db.subscribers.filter((s) => !s.unsubscribed).length

  return (
    <>
      <PageHead
        title="Subscribers"
        intro={`${active} people have agreed to get offers by email. Export the list to send a campaign from your email tool.`}
        actions={
          <a href="/admin/export/subscribers" className={btn('outline')}>
            <Download className="h-4 w-4" /> Export
          </a>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_340px] xl:items-start">
        <Card pad={false}>
          <Table head={['Name', 'Email', 'From', 'Signed up', '', '']} empty="No one has signed up yet.">
            {db.subscribers.map((s) => (
              <tr key={s.id}>
                <td className={`${td} font-semibold text-ink`}>{s.name || <span className="text-muted">–</span>}</td>
                <td className={td}>{s.email}</td>
                <td className={td}>{s.source}</td>
                <td className={`${td} whitespace-nowrap`}>{formatWhen(s.createdAt)}</td>
                <td className={td}>{s.unsubscribed ? <Badge>Unsubscribed</Badge> : <Badge tone="green">Subscribed</Badge>}</td>
                <td className={`${td} text-right whitespace-nowrap`}>
                  <ActionForm action={updateSubscriber} quiet className="inline-flex gap-1">
                    <input type="hidden" name="id" value={s.id} />
                    <Submit tone="ghost" size="sm" name="op" value={s.unsubscribed ? 'resubscribe' : 'unsubscribe'}>
                      {s.unsubscribed ? 'Resubscribe' : 'Unsubscribe'}
                    </Submit>
                  </ActionForm>
                  <ActionForm action={updateSubscriber} confirm={`Delete ${s.email} completely?`} quiet className="inline-flex">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="op" value="delete" />
                    <Submit tone="ghost" size="sm" className="text-danger">
                      Delete
                    </Submit>
                  </ActionForm>
                </td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Add someone">
          <ActionForm action={addSubscriber} resetOnSuccess className="space-y-4">
            <Input label="Name" name="name" />
            <Input label="Email" name="email" type="email" required />
            <p className="text-xs text-muted">Only add people who have agreed to receive marketing emails (UK GDPR and PECR).</p>
            <Submit>Add</Submit>
          </ActionForm>
        </Card>
      </div>
    </>
  )
}
