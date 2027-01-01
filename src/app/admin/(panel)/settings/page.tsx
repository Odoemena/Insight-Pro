import type { Metadata } from 'next'
import Link from 'next/link'
import { ActionForm, Submit } from '../../../../components/admin/ActionForm'
import { Card, Checkbox, Input, PageHead, Textarea } from '../../../../components/admin/ui'
import { site } from '../../../../content/site'
import { saveSettings } from '../../../../server/actions/manage'
import { readDb } from '../../../../server/store'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const db = await readDb()
  const { business, host, policy, bookings, announcement } = db.settings
  const overrides = db.stays.filter((s) => s.policyOverride)

  return (
    <>
      <PageHead title="Settings" intro="Contact details and booking rules for the whole website. Each property can override the booking rules on its own page." />

      <ActionForm action={saveSettings} className="space-y-6 pb-6">
        <Card title="Online booking">
          <div className="space-y-4">
            <Checkbox name="accepting" defaultChecked={bookings.accepting} label="Take bookings on the website" hint="Switch off to pause new bookings (for example while you sort out a problem). Guests can still browse." />
            <Textarea label="Message shown while bookings are paused" name="closedMessage" defaultValue={bookings.closedMessage} rows={2} />
          </div>
        </Card>

        <Card title="Booking rules">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input label="Check-in from" name="checkInFrom" required defaultValue={policy.checkInFrom} />
            <Input label="Check-out by" name="checkOutBy" required defaultValue={policy.checkOutBy} />
            <Input label="Deposit (%)" name="depositPercent" type="number" min={0} max={100} required defaultValue={Math.round(policy.depositShare * 100)} hint="Taken at booking when a guest pays a deposit." />
            <Input label="Balance due (days before arrival)" name="balanceDaysBefore" type="number" min={0} required defaultValue={policy.balanceDaysBefore} hint="Closer than this, guests pay in full." />
            <Input label="Free cancellation (days before arrival)" name="freeCancellationDays" type="number" min={0} required defaultValue={policy.freeCancellationDays} />
          </div>
          {overrides.length > 0 && (
            <p className="mt-4 rounded-xl bg-surface px-4 py-3 text-sm text-text">
              These properties have their own rules:{' '}
              {overrides.map((s, i) => (
                <span key={s.slug}>
                  {i > 0 && ', '}
                  <Link href={`/admin/properties/${s.slug}`} className="font-semibold text-ink underline">
                    {s.name}
                  </Link>
                </span>
              ))}
              .
            </p>
          )}
          <p className="mt-3 text-xs text-muted">Changes apply to new bookings. Check the booking terms and cancellation policy pages still match.</p>
        </Card>

        <Card title="Contact details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Email" name="email" type="email" required defaultValue={business.email} />
            <Input label="Phone" name="phone" type="tel" defaultValue={business.phone} hint="Empty = not shown" />
            <Input label="WhatsApp number" name="whatsapp" defaultValue={business.whatsapp} placeholder="447700900123" hint="International format, no + or spaces. Empty = not shown." />
            <Input label="Instagram link" name="instagram" type="url" defaultValue={business.instagram} placeholder="https://instagram.com/…" />
            <Input
              label="Usual reply time"
              name="replyTime"
              defaultValue={business.replyTime ?? ''}
              placeholder="within 2 hours, 8am to 10pm"
              hint="Shown as “We usually reply …” on the Contact page and the host card. Only promise what you can keep. Empty = not shown."
            />
          </div>
        </Card>

        <Card title="Company details">
          <p className="mb-4 text-sm text-text">
            Shown at the bottom of every page. If InsightPro is a limited company, UK law requires the registered name, number, place of registration and registered office on the website.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Registered company name" name="legalName" defaultValue={business.legalName ?? ''} placeholder={`${site.legalName} Ltd`} hint={`Empty = “${site.legalName}”`} />
            <Input label="Company number" name="companyNumber" defaultValue={business.companyNumber ?? ''} placeholder="12345678" hint="From Companies House. Empty = no company line." />
            <Input label="Registered in" name="registeredIn" defaultValue={business.registeredIn ?? ''} placeholder="England and Wales" />
            <Input label="Registered office address" name="registeredOffice" defaultValue={business.registeredOffice ?? ''} placeholder="1 Example Street, Birmingham B1 1AA" />
          </div>
        </Card>

        <Card title="Meet your host">
          <p className="mb-4 text-sm text-text">A short card with a friendly face on the About page and every apartment page, as guests expect on Airbnb. Hidden until you add a name.</p>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
            <div className="space-y-4">
              <Input label="Host name" name="hostName" defaultValue={host?.name ?? ''} placeholder="e.g. Sam" />
              <Textarea
                label="A few words from the host"
                name="hostIntro"
                defaultValue={host?.intro ?? ''}
                rows={3}
                maxLength={600}
                placeholder="I look after our apartments myself and live nearby, so if you need anything during your stay, I’m a message away."
              />
              <label className="block text-sm">
                <span className="font-semibold text-ink">Photo</span>
                <input type="file" name="hostPhoto" accept="image/jpeg,image/png,image/webp" className="mt-1.5 block w-full text-sm text-text file:mr-3 file:rounded-full file:border-0 file:bg-surface file:px-4 file:py-2 file:font-semibold file:text-ink" />
                <span className="mt-1 block text-xs text-muted">A clear, smiling head-and-shoulders photo works best. JPEG, PNG or WebP, up to 3.5 MB.</span>
              </label>
              {host?.photo && <Checkbox name="removeHostPhoto" label="Remove the current photo" />}
            </div>
            {host?.photo && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={host.photo} alt="Current host photo" className="h-28 w-28 rounded-full object-cover" />
            )}
          </div>
        </Card>

        <Card title="Banner across the website">
          <div className="space-y-4">
            <Checkbox name="announcementEnabled" defaultChecked={announcement.enabled} label="Show a banner at the top of every page" hint="For offers or news, e.g. “10% off January stays with code NEWYEAR”." />
            <Input label="Banner text" name="announcementText" defaultValue={announcement.text} maxLength={200} />
            <Input label="Link (optional)" name="announcementLink" defaultValue={announcement.link} placeholder="/stays" hint="A page on this site, starting with /" />
          </div>
        </Card>

        <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-line bg-surface/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
          <Submit>Save settings</Submit>
        </div>
      </ActionForm>

      <Card title="Admin password" className="mt-2">
        <p className="text-sm text-text">
          The password is set on the server as <code className="rounded bg-surface px-1.5 py-0.5">ADMIN_PASSWORD</code> (in <code className="rounded bg-surface px-1.5 py-0.5">.env.local</code> or the host’s settings).
          Changing it signs everyone out. Separate logins for each team member come with the database in stage 2.
        </p>
      </Card>
    </>
  )
}
