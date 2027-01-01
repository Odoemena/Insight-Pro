import type { Metadata } from 'next'
import { Card, formatWhen, PageHead, Table, td } from '../../../../components/admin/ui'
import { readDb } from '../../../../server/store'

export const metadata: Metadata = { title: 'Activity log' }

export default async function ActivityPage() {
  const db = await readDb()
  return (
    <>
      <PageHead title="Activity log" intro="The last 500 changes made in the admin, newest first." />
      <Card pad={false}>
        <Table head={['When', 'What', 'Details']} empty="Nothing yet.">
          {db.activity.map((a) => (
            <tr key={a.id}>
              <td className={`${td} whitespace-nowrap text-muted`}>{formatWhen(a.at)}</td>
              <td className={`${td} font-semibold whitespace-nowrap text-ink`}>{a.action}</td>
              <td className={td}>{a.detail}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </>
  )
}
