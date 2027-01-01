import { Resend } from 'resend'
import { arrivesSoon, formatMoney } from '../lib/booking'
import { addDays, formatDate, today } from '../lib/dates'
import type { ArrivalGuide, Booking, Db } from '../types'
import { effectivePolicy } from './public'

/*
 * Email through Resend (https://resend.com). Settings in .env.local / the server:
 *   RESEND_API_KEY     re_…
 *   EMAIL_FROM         e.g. InsightPro <bookings@insightproproperties.com> (the domain must be verified in Resend)
 *   RESEND_SEGMENT_ID  optional: newsletter subscribers are also added to this segment
 *
 * Without RESEND_API_KEY nothing is sent (the forms and bookings still work), which keeps
 * local development quiet. Sending never throws: a failed email must not undo a booking.
 */

let client: Resend | null = null
const resend = () => (client ??= new Resend(process.env.RESEND_API_KEY))

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY)
const from = () => process.env.EMAIL_FROM || 'InsightPro <onboarding@resend.dev>'
const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5392').replace(/\/$/, '')

type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string; key?: string }

/** True when Resend accepted the email */
async function send(m: Mail): Promise<boolean> {
  if (!emailConfigured()) {
    console.info(`[email skipped: RESEND_API_KEY not set] to ${m.to}: ${m.subject}`)
    return false
  }
  try {
    const { error } = await resend().emails.send(
      { from: from(), to: m.to, subject: m.subject, html: m.html, text: m.text, replyTo: m.replyTo },
      // The same key twice within 24 hours sends only one email, so a retry cannot double up
      m.key ? { idempotencyKey: m.key } : undefined,
    )
    if (error) console.error(`Email to ${m.to} failed:`, error.message)
    return !error
  } catch (e) {
    console.error(`Email to ${m.to} failed:`, e)
    return false
  }
}

/* ---------- Layout ---------- */

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Simple, table-based layout that holds up in Gmail, Outlook and Apple Mail */
function layout(heading: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#fff3e8;font-family:Arial,Helvetica,sans-serif;color:#1f1a17">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fff3e8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#d8391d;padding:18px 28px;color:#ffffff;font-size:20px;font-weight:bold">InsightPro</td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${esc(heading)}</h1>
${body}
</td></tr>
<tr><td style="padding:18px 28px;background:#ffebe5;font-size:12px;color:#6b625b;line-height:1.5">InsightPro serviced apartments, Jewellery Quarter, Birmingham · <a href="${siteUrl()}" style="color:#6b625b">${esc(siteUrl().replace(/^https?:\/\//, ''))}</a></td></tr>
</table></td></tr></table></body></html>`
}

const p = (html: string) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.6">${html}</p>`
const rows = (items: [string, string][]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 18px;background:#fff3e8;border-radius:12px;padding:12px 16px">${items
    .map(([k, v]) => `<tr><td style="padding:5px 0;font-size:14px;color:#6b625b">${esc(k)}</td><td align="right" style="padding:5px 0;font-size:14px;font-weight:bold">${esc(v)}</td></tr>`)
    .join('')}</table>`
const text = (lines: (string | false | undefined)[]) => lines.filter((l) => l !== false && l !== undefined).join('\n')

/* ---------- Contact form ---------- */

type Enquiry = { name: string; email: string; phone: string; stay: string; message: string }

export async function sendEnquiryEmails(db: Pick<Db, 'settings'>, m: Enquiry) {
  const first = m.name.split(' ')[0]
  await Promise.all([
    // To the guest: we got it
    send({
      to: m.email,
      replyTo: db.settings.business.email,
      subject: 'Thanks for getting in touch with InsightPro',
      html: layout(`Thanks, ${first}`, p('We’ve got your message and will reply soon, usually within a few hours.') + p('Here’s what you sent us:') + p(`<i>${esc(m.message).replace(/\n/g, '<br>')}</i>`)),
      text: text([`Thanks, ${first}`, '', 'We’ve got your message and will reply soon, usually within a few hours.', '', 'What you sent us:', m.message]),
    }),
    // To the team: a new enquiry; Reply goes straight to the guest
    send({
      to: db.settings.business.email,
      replyTo: m.email,
      subject: `New enquiry from ${m.name}`,
      html: layout('New website enquiry', rows([['Name', m.name], ['Email', m.email], ['Phone', m.phone || '–'], ['Apartment', m.stay || '–']]) + p(esc(m.message).replace(/\n/g, '<br>'))),
      text: text([`New enquiry from ${m.name}`, `Email: ${m.email}`, `Phone: ${m.phone || '–'}`, `Apartment: ${m.stay || '–'}`, '', m.message]),
    }),
  ])
}

/* ---------- Newsletter ---------- */

/** Adds a subscriber to Resend's contacts, so newsletters can be sent from Resend (Broadcasts) */
export async function addNewsletterContact(c: { email: string; name: string }) {
  if (!emailConfigured()) return
  const [firstName, ...rest] = c.name.trim().split(/\s+/)
  const segment = process.env.RESEND_SEGMENT_ID
  try {
    const { error } = await resend().contacts.create({
      email: c.email,
      firstName: firstName || undefined,
      lastName: rest.join(' ') || undefined,
      unsubscribed: false,
      ...(segment ? { segments: [{ id: segment }] } : {}),
    })
    // Already a contact: make sure they are subscribed again
    if (error) await resend().contacts.update({ email: c.email, unsubscribed: false })
  } catch (e) {
    console.error(`Adding ${c.email} to Resend contacts failed:`, e)
  }
}

export async function sendWelcomeEmail(c: { email: string; name: string }) {
  const first = c.name.trim().split(/\s+/)[0] || 'there'
  await send({
    to: c.email,
    subject: 'You’re on the InsightPro list',
    html: layout(
      `Welcome, ${first}`,
      p('Thanks for signing up. We’ll email you now and then with offers, new apartments and things to do in the Jewellery Quarter. No more than a couple of times a month.') +
        p(`You can unsubscribe at any time from the link in any of our emails, or just reply to this one.`) +
        p(`<a href="${siteUrl()}/stays" style="display:inline-block;background:#d8391d;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">See our apartments</a>`),
    ),
    text: text([`Welcome, ${first}`, '', 'Thanks for signing up. We’ll email you now and then with offers, new apartments and things to do in the Jewellery Quarter.', '', 'Unsubscribe at any time from the link in any of our emails, or reply to this one.', '', `${siteUrl()}/stays`]),
    key: `welcome-${c.email}-${today()}`,
  })
}

/* ---------- Booking confirmed ---------- */

export async function sendBookingEmails(db: Db, b: Booking) {
  const record = db.stays.find((s) => s.slug === b.staySlug)
  const stayName = record?.name ?? b.staySlug
  const policy = effectivePolicy(db, record ?? {})
  const balance = Math.round((b.total - b.paid) * 100) / 100
  const balanceDue = addDays(b.checkIn, -policy.balanceDaysBefore)
  const freeUntil = addDays(b.checkIn, -policy.freeCancellationDays)
  const nights = Math.round((Date.parse(b.checkOut) - Date.parse(b.checkIn)) / 86_400_000)

  const details: [string, string][] = [
    ['Booking reference', b.ref],
    ['Apartment', stayName],
    ['Check-in', `${formatDate(b.checkIn, 'long')}, from ${policy.checkInFrom}`],
    ['Check-out', `${formatDate(b.checkOut, 'long')}, by ${policy.checkOutBy}`],
    ['Nights', String(nights)],
    ['Guests', String(b.guests)],
    ['Total', formatMoney(b.total)],
    ['Paid', formatMoney(b.paid)],
    ...(balance > 0 ? ([['Balance', `${formatMoney(balance)}, due ${formatDate(balanceDue, 'long')}`]] as [string, string][]) : []),
  ]

  // Last-minute stays get the arrival guide straight after payment, if the property's guide is filled in.
  // If it isn't, the team is told to send the door code themselves, as the guest arrives soon.
  const g = db.stays.find((s) => s.slug === b.staySlug)?.arrivalGuide
  const ready = !!(g?.address && g.doorCode)
  const soon = arrivesSoon(b.checkIn)
  const guideLine = soon
    ? ready
      ? 'Your arrival guide with the address, door code, Wi-Fi and parking follows in a separate email in the next few minutes.'
      : 'As you’re arriving soon, we’ll email you the address, door code, Wi-Fi and parking details shortly, well before check-in.'
    : `About 3 days before you arrive, on ${formatDate(addDays(b.checkIn, -3), 'long')}, we’ll email you the address, door code, Wi-Fi and parking details.`
  const teamGuideText = soon
    ? ready
      ? 'Check-in is soon, so the arrival guide (address, door code, Wi-Fi) was emailed to the guest straight away.'
      : `ACTION NEEDED: check-in is ${formatDate(b.checkIn, 'long')}, but this property has no arrival guide (address and door code), so the guest has NOT been sent them. Fill in the property's arrival guide and press "Send arrival guide" on the booking, or contact the guest now.`
    : ready
      ? `The arrival guide (address, door code, Wi-Fi) is emailed to the guest automatically on ${formatDate(addDays(b.checkIn, -3), 'long')}.`
      : `This property has no arrival guide yet. Fill in its address and door code before ${formatDate(addDays(b.checkIn, -3), 'long')}, when it is emailed to the guest automatically.`
  const teamGuideNote = soon && !ready ? p(`<b style="color:#b42318">${esc(teamGuideText)}</b>`) : p(esc(teamGuideText))

  await Promise.all([
    send({
      to: b.guest.email,
      replyTo: db.settings.business.email,
      subject: `Booking confirmed: ${stayName}, ${formatDate(b.checkIn, 'medium')} (${b.ref})`,
      html: layout(
        `You’re booked, ${b.guest.firstName}!`,
        p(`Thank you for booking ${esc(stayName)}. Here are your details:`) +
          rows(details) +
          (freeUntil >= today() ? p(`<b>Free cancellation</b> until ${formatDate(freeUntil, 'long')}.`) : '') +
          (balance > 0 ? p(`We’ll take the balance of ${formatMoney(balance)} from the same card on ${formatDate(balanceDue, 'long')}. You don’t need to do anything.`) : '') +
          p(`${guideLine} If anything changes, or you have a question, just reply to this email.`),
      ),
      text: text([
        `You’re booked, ${b.guest.firstName}!`,
        '',
        ...details.map(([k, v]) => `${k}: ${v}`),
        '',
        freeUntil >= today() && `Free cancellation until ${formatDate(freeUntil, 'long')}.`,
        balance > 0 && `We’ll take the balance of ${formatMoney(balance)} from the same card on ${formatDate(balanceDue, 'long')}. You don’t need to do anything.`,
        `${guideLine} Reply to this email with any questions.`,
      ]),
      key: `booking-confirmed-${b.id}`,
    }),
    send({
      to: db.settings.business.email,
      replyTo: b.guest.email,
      subject: `New booking ${b.ref}: ${stayName}, ${formatDate(b.checkIn, 'medium')}`,
      html: layout(
        'New online booking',
        rows([['Guest', `${b.guest.firstName} ${b.guest.lastName}`], ['Email', b.guest.email], ['Phone', b.guest.phone], ...details, ['Arrival', b.arrival || '–']]) +
          (b.guestNotes ? p(`<b>From the guest:</b> ${esc(b.guestNotes)}`) : '') +
          teamGuideNote +
          p(`<a href="${siteUrl()}/admin/bookings/${b.id}">Open the booking in the admin</a>`),
      ),
      text: text([`New online booking ${b.ref}`, `${b.guest.firstName} ${b.guest.lastName}, ${b.guest.email}, ${b.guest.phone}`, ...details.map(([k, v]) => `${k}: ${v}`), b.guestNotes && `From the guest: ${b.guestNotes}`, '', teamGuideText]),
      key: `booking-notify-${b.id}`,
    }),
  ])
}

/* ---------- The balance of deposit bookings ---------- */

export async function sendBalancePaidEmail(db: Db, b: Booking, amount: number) {
  const stayName = db.stays.find((s) => s.slug === b.staySlug)?.name ?? b.staySlug
  await send({
    to: b.guest.email,
    replyTo: db.settings.business.email,
    subject: `Balance paid: ${stayName}, ${formatDate(b.checkIn, 'medium')} (${b.ref})`,
    html: layout(
      `Thanks, ${b.guest.firstName}. You’re all paid up`,
      p(`We’ve received the balance of <b>${formatMoney(amount)}</b> for your stay at ${esc(stayName)}.`) +
        rows([['Booking reference', b.ref], ['Check-in', formatDate(b.checkIn, 'long')], ['Total paid', formatMoney(b.paid)]]) +
        p(arrivesSoon(b.checkIn) ? 'Your arrival guide with the address, door code, Wi-Fi and parking will be with you shortly, in a separate email.' : `About 3 days before you arrive, on ${formatDate(addDays(b.checkIn, -3), 'long')}, we’ll email you the address, door code, Wi-Fi and parking details.`),
    ),
    text: text([`Thanks, ${b.guest.firstName}. You’re all paid up.`, '', `We’ve received the balance of ${formatMoney(amount)} for ${stayName} (${b.ref}).`, `Total paid: ${formatMoney(b.paid)}`]),
    key: `balance-paid-${b.id}-${b.stripe?.balancePaymentIntentId ?? ''}`,
  })
}

export async function sendBalanceLinkEmail(db: Db, b: Booking, amount: number, why: string) {
  const stayName = db.stays.find((s) => s.slug === b.staySlug)?.name ?? b.staySlug
  const link = `${siteUrl()}/pay/${b.id}?t=${b.payToken}`
  await Promise.all([
    send({
      to: b.guest.email,
      replyTo: db.settings.business.email,
      subject: `Action needed: please pay your balance for ${stayName} (${b.ref})`,
      html: layout(
        `Please pay your balance, ${b.guest.firstName}`,
        p(`We tried to take the balance of <b>${formatMoney(amount)}</b> for your stay at ${esc(stayName)} (${formatDate(b.checkIn, 'long')}), but it didn’t go through. This often just means your bank wants you to approve it.`) +
          p(`<a href="${link}" style="display:inline-block;background:#d8391d;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">Pay ${formatMoney(amount)} securely</a>`) +
          p('Please pay before you arrive so we can send your arrival details. If you have any trouble, just reply to this email.'),
      ),
      text: text([`Please pay your balance, ${b.guest.firstName}`, '', `We tried to take the balance of ${formatMoney(amount)} for ${stayName} (${b.ref}), but it didn’t go through.`, '', `Pay securely here: ${link}`]),
      key: `balance-link-${b.id}-${today()}`,
    }),
    send({
      to: db.settings.business.email,
      subject: `Balance not taken: ${b.ref}, ${b.guest.firstName} ${b.guest.lastName}`,
      html: layout(
        'A balance payment didn’t go through',
        rows([['Booking', b.ref], ['Guest', `${b.guest.firstName} ${b.guest.lastName}`], ['Amount', formatMoney(amount)], ['Check-in', formatDate(b.checkIn, 'long')]]) +
          p(esc(why)) +
          p('The guest has been emailed a link to pay it themselves. The booking shows as paid in the admin once they do.') +
          p(`<a href="${siteUrl()}/admin/bookings/${b.id}">Open the booking in the admin</a>`),
      ),
      text: text([`Balance not taken for ${b.ref} (${formatMoney(amount)}).`, why, 'The guest has been emailed a link to pay it themselves.']),
      key: `balance-link-team-${b.id}-${today()}`,
    }),
  ])
}

/* ---------- Arrival guide, cancellation, review request ---------- */

const cta = (href: string, label: string) =>
  p(`<a href="${href}" style="display:inline-block;background:#d8391d;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">${esc(label)}</a>`)
/** Admin-typed text: escaped, line breaks kept */
const para = (s: string) => esc(s).replace(/\r?\n/g, '<br>')

/** About 3 days before check-in: address, door code, Wi-Fi, parking. Returns true once sent. */
export async function sendArrivalGuideEmail(db: Db, b: Booking, guide: ArrivalGuide) {
  const record = db.stays.find((s) => s.slug === b.staySlug)
  const stayName = record?.name ?? b.staySlug
  const policy = effectivePolicy(db, record ?? {})
  const wifi = [guide.wifiName && `Network: ${guide.wifiName}`, guide.wifiPassword && `Password: ${guide.wifiPassword}`].filter(Boolean).join(' · ')
  const sections: [string, string][] = [
    ['Address', guide.address],
    ['Getting in', guide.doorCode],
    ['Wi-Fi', wifi],
    ['Parking', guide.parking],
    ['Getting there', guide.directions],
    ['Good to know', guide.notes],
  ].filter((s): s is [string, string] => Boolean(s[1]))
  const { phone, whatsapp, email } = db.settings.business
  return send({
    to: b.guest.email,
    replyTo: email,
    subject: `Your arrival guide for ${stayName} (${formatDate(b.checkIn, 'medium')})`,
    html: layout(
      `See you soon, ${b.guest.firstName}`,
      p(`Here is everything you need for your stay at <b>${esc(stayName)}</b>. Please keep this email private: it has your door code.`) +
        rows([['Booking reference', b.ref], ['Check-in', `${formatDate(b.checkIn, 'long')}, from ${policy.checkInFrom}`], ['Check-out', `${formatDate(b.checkOut, 'long')}, by ${policy.checkOutBy}`]]) +
        sections.map(([title, body]) => p(`<b>${esc(title)}</b><br>${para(body)}`)).join('') +
        p(`Need anything? Reply to this email${phone ? `, call ${esc(phone)}` : ''}${whatsapp ? ' or message us on WhatsApp' : ''}.`),
    ),
    text: text([
      `See you soon, ${b.guest.firstName}`,
      '',
      `${stayName} · ${b.ref}`,
      `Check-in: ${formatDate(b.checkIn, 'long')}, from ${policy.checkInFrom}`,
      `Check-out: ${formatDate(b.checkOut, 'long')}, by ${policy.checkOutBy}`,
      '',
      ...sections.flatMap(([title, body]) => [`${title}:`, body, '']),
      phone && `Phone: ${phone}`,
    ]),
    key: `arrival-guide-${b.id}`,
  })
}

/** After a cancellation: what was refunded and when it arrives */
export async function sendCancellationEmail(db: Db, b: Booking, refund: { amount: number; online: boolean }) {
  const stayName = db.stays.find((s) => s.slug === b.staySlug)?.name ?? b.staySlug
  const refundLine =
    refund.amount > 0
      ? refund.online
        ? `We’ve refunded <b>${formatMoney(refund.amount)}</b> to the card you paid with. It usually shows within 5 to 10 working days, depending on your bank.`
        : `A refund of <b>${formatMoney(refund.amount)}</b> is on its way to you.`
      : 'No refund is due for this cancellation under our cancellation policy.'
  await send({
    to: b.guest.email,
    replyTo: db.settings.business.email,
    subject: `Booking cancelled: ${stayName}, ${formatDate(b.checkIn, 'medium')} (${b.ref})`,
    html: layout(
      'Your booking is cancelled',
      p(`Hello ${esc(b.guest.firstName)}, your booking at ${esc(stayName)} has been cancelled.`) +
        rows([['Booking reference', b.ref], ['Dates', `${formatDate(b.checkIn, 'medium')} – ${formatDate(b.checkOut, 'medium')}`], ['Refund', formatMoney(refund.amount)]]) +
        p(refundLine) +
        p('If you didn’t expect this, or have any questions, just reply to this email. We’d love to host you another time.'),
    ),
    text: text([
      'Your booking is cancelled',
      '',
      `${stayName} · ${b.ref} · ${formatDate(b.checkIn, 'medium')} – ${formatDate(b.checkOut, 'medium')}`,
      refundLine.replace(/<\/?b>/g, ''),
      '',
      'Questions? Just reply to this email.',
    ]),
    key: `cancelled-${b.id}`,
  })
}

/** The day after check-out: a link to review the stay. Returns true once sent. */
export async function sendReviewRequestEmail(db: Db, b: Booking) {
  const stayName = db.stays.find((s) => s.slug === b.staySlug)?.name ?? b.staySlug
  const link = `${siteUrl()}/review/${b.id}?t=${b.reviewToken}`
  return send({
    to: b.guest.email,
    replyTo: db.settings.business.email,
    subject: `How was your stay at ${stayName}?`,
    html: layout(
      `How was your stay, ${b.guest.firstName}?`,
      p(`Thank you for staying at <b>${esc(stayName)}</b>. We hope you had a lovely time.`) +
        p('Would you take a minute to rate your stay? Your review helps other guests choose, and helps us keep improving.') +
        cta(link, 'Leave a review') +
        p('If anything wasn’t right, please reply to this email and tell us directly.'),
    ),
    text: text([`How was your stay, ${b.guest.firstName}?`, '', `Thank you for staying at ${stayName}.`, `Leave a review: ${link}`]),
    key: `review-request-${b.id}`,
  })
}
