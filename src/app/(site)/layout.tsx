import { Footer } from '../../components/layout/Footer'
import { SiteChrome } from '../../components/layout/SiteChrome'
import { SiteAnalytics } from '../../components/layout/SiteAnalytics'
import { getSettings } from '../../server/public'

/** The public site: notice strip, menu bar and footer around every page */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings()
  return (
    <>
      <SiteChrome email={settings.business.email} announcement={settings.announcement}>
        {children}
      </SiteChrome>
      <Footer business={settings.business} />
      <SiteAnalytics />
    </>
  )
}
