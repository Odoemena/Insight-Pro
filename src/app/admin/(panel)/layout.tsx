import { AdminShell } from '../../../components/admin/AdminShell'
import { site } from '../../../content/site'
import { requireAdmin } from '../../../server/auth'
import { readDb } from '../../../server/store'

/** Every signed-in admin page: checks the session, then shows the left-hand navigation */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  const db = await readDb()
  const counts = {
    pendingBookings: db.bookings.filter((b) => b.status === 'pending').length,
    newMessages: db.messages.filter((m) => m.status === 'new').length,
    pendingReviews: db.reviews.filter((r) => r.status === 'pending').length,
  }
  return (
    <AdminShell counts={counts} siteName={site.name}>
      {children}
    </AdminShell>
  )
}
