import type { Metadata } from 'next'
import { PropertyEditor } from '../../../../../components/admin/PropertyEditor'
import { PageHead } from '../../../../../components/admin/ui'
import { readDb } from '../../../../../server/store'

export const metadata: Metadata = { title: 'Add property' }

export default async function NewPropertyPage() {
  const db = await readDb()
  return (
    <>
      <PageHead
        title="Add a property"
        intro="It stays hidden from guests until you set it live, so you can save as you go."
        back={{ href: '/admin/properties', label: 'Properties' }}
      />
      <PropertyEditor defaults={db.settings.policy} />
    </>
  )
}
