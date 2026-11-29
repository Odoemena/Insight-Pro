import { LinkButton } from '../../../components/admin/ui'

export default function AdminNotFound() {
  return (
    <div className="rounded-2xl border border-line bg-white p-10 text-center">
      <p className="text-xl font-extrabold text-ink">Not found</p>
      <p className="mt-2 text-text">It may have been deleted, or the link is wrong.</p>
      <div className="mt-6">
        <LinkButton href="/admin">Back to the dashboard</LinkButton>
      </div>
    </div>
  )
}
