import SiteLayout from './(site)/layout'
import SiteNotFound from './(site)/not-found'

/** Addresses that match no page at all: shown with the public menu bar and footer */
export default function NotFound() {
  return (
    <SiteLayout>
      <SiteNotFound />
    </SiteLayout>
  )
}
