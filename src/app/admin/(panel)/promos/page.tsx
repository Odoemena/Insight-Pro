import type { Metadata } from 'next'
import Link from 'next/link'
import { ActionForm, Submit } from '../../../../components/admin/ActionForm'
import { Badge, Card, Checkbox, Input, NativeSelect, PageHead, Table, td } from '../../../../components/admin/ui'
import { formatDate, today } from '../../../../lib/dates'
import { describePromo } from '../../../../lib/promo'
import { deletePromo, savePromo, togglePromo } from '../../../../server/actions/manage'
import { readDb } from '../../../../server/store'
import type { Promo } from '../../../../types'

export const metadata: Metadata = { title: 'Promo codes' }

type Props = { searchParams: Promise<{ edit?: string }> }

function state(p: Promo, now: string): [string, 'green' | 'grey' | 'amber' | 'red'] {
  if (!p.active) return ['Off', 'grey']
  if (p.validTo && now > p.validTo) return ['Expired', 'red']
  if (p.maxUses && p.uses >= p.maxUses) return ['Used up', 'red']
  if (p.validFrom && now < p.validFrom) return ['Scheduled', 'amber']
  return ['Active', 'green']
}

export default async function PromosPage({ searchParams }: Props) {
  const { edit } = await searchParams
  const db = await readDb()
  const now = today()
  const editing = db.promos.find((p) => p.id === edit)
  const stayName = (slug: string) => db.stays.find((s) => s.slug === slug)?.name ?? slug

  return (
    <>
      <PageHead title="Promo codes" intro="Discount codes for direct bookings: a percentage or an amount off, for set dates, properties or stay lengths." />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px] xl:items-start">
        <Card pad={false}>
          <Table head={['Code', 'Discount', 'Valid', 'For', 'Used', 'Status', '']} empty="No promo codes yet. Create one on the right.">
            {db.promos.map((p) => {
              const [label, tone] = state(p, now)
              return (
                <tr key={p.id}>
                  <td className={td}>
                    <span className="font-mono font-bold text-ink">{p.code}</span>
                    {p.description && <span className="block text-xs text-muted">{p.description}</span>}
                  </td>
                  <td className={`${td} font-semibold`}>
                    {describePromo(p)}
                    {p.minNights && <span className="block text-xs font-normal text-muted">{p.minNights}+ nights</span>}
                  </td>
                  <td className={`${td} whitespace-nowrap`}>
                    {p.validFrom || p.validTo ? `${p.validFrom ? formatDate(p.validFrom) : 'Now'} – ${p.validTo ? formatDate(p.validTo) : 'no end'}` : 'Always'}
                  </td>
                  <td className={td}>{p.staySlugs.length ? p.staySlugs.map(stayName).join(', ') : 'All properties'}</td>
                  <td className={`${td} tabular-nums`}>
                    {p.uses}
                    {p.maxUses ? ` / ${p.maxUses}` : ''}
                  </td>
                  <td className={td}>
                    <Badge tone={tone}>{label}</Badge>
                  </td>
                  <td className={`${td} text-right whitespace-nowrap`}>
                    <div className="inline-flex items-center gap-1">
                      <Link href={`/admin/promos?edit=${p.id}`} className="rounded-full px-3 py-1.5 text-sm font-bold text-ink hover:bg-surface">
                        Edit
                      </Link>
                      <ActionForm action={togglePromo} quiet>
                        <input type="hidden" name="id" value={p.id} />
                        <Submit tone="ghost" size="sm">
                          {p.active ? 'Turn off' : 'Turn on'}
                        </Submit>
                      </ActionForm>
                      <ActionForm action={deletePromo} confirm={`Delete ${p.code}?`} quiet>
                        <input type="hidden" name="id" value={p.id} />
                        <Submit tone="ghost" size="sm" className="text-danger">
                          Delete
                        </Submit>
                      </ActionForm>
                    </div>
                  </td>
                </tr>
              )
            })}
          </Table>
        </Card>

        <Card
          title={editing ? `Edit ${editing.code}` : 'New promo code'}
          actions={
            editing && (
              <Link href="/admin/promos" className="text-sm font-bold text-ink hover:underline">
                Cancel
              </Link>
            )
          }
          className="xl:sticky xl:top-8"
        >
          <ActionForm key={editing?.id ?? 'new'} action={savePromo} resetOnSuccess={!editing} className="space-y-4">
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <Input label="Code" name="code" required defaultValue={editing?.code} placeholder="e.g. WELCOME10" className="font-mono uppercase" />
            <div className="grid grid-cols-2 gap-3">
              <NativeSelect
                label="Type"
                name="kind"
                defaultValue={editing?.kind ?? 'percent'}
                options={[
                  { value: 'percent', label: '% off' },
                  { value: 'fixed', label: '£ off' },
                ]}
              />
              <Input label="Amount" name="value" type="number" min={1} step="0.01" required defaultValue={editing?.value} />
            </div>
            <Input label="Note for the team" name="description" defaultValue={editing?.description} placeholder="e.g. Newsletter offer, spring" />
            <div className="grid grid-cols-2 gap-3">
              <Input label="Valid from" name="validFrom" type="date" defaultValue={editing?.validFrom} />
              <Input label="Valid until" name="validTo" type="date" defaultValue={editing?.validTo} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input label="Minimum nights" name="minNights" type="number" min={1} defaultValue={editing?.minNights} />
              <Input label="Use limit" name="maxUses" type="number" min={1} defaultValue={editing?.maxUses} hint="Empty = unlimited" />
            </div>
            <fieldset>
              <legend className="mb-2 text-sm font-bold text-ink">Properties</legend>
              <p className="mb-2 text-xs text-muted">Tick none for every property.</p>
              <div className="space-y-2">
                {db.stays.map((s) => (
                  <Checkbox key={s.slug} name="staySlugs" value={s.slug} label={s.name} defaultChecked={editing?.staySlugs.includes(s.slug)} />
                ))}
              </div>
            </fieldset>
            <Checkbox name="active" label="Active" defaultChecked={editing?.active ?? true} />
            <Submit>{editing ? 'Save code' : 'Create code'}</Submit>
          </ActionForm>
          <p className="mt-4 text-xs text-muted">Codes can be used on bookings added here now. Guests will enter them at checkout once online payment is connected.</p>
        </Card>
      </div>
    </>
  )
}
