import type { NavLink } from '../types'

/*
 * Business details. TODO (from InsightPro): confirm the email, and add a phone/WhatsApp
 * number and social links; anything left empty is simply not shown.
 */
export const site = {
  name: 'InsightPro',
  legalName: 'InsightPro Properties',
  tagline: 'Stays in the heart of Birmingham',
  description:
    'Stylish serviced apartments in Birmingham’s Jewellery Quarter, minutes from the city centre and Utilita Arena. Book direct for the best rate, with no platform fees.',
  email: 'hello@insightpro.co.uk',
  phone: '',
  /** International format without + (e.g. 447700900123), for wa.me links */
  whatsapp: '',
  instagram: '',
  city: 'Birmingham',
  area: 'Jewellery Quarter',
  checkInFrom: '3pm',
  checkOutBy: '11am',
  currency: 'GBP',
  /** Share of the total taken now when a guest chooses to pay a deposit. TODO: confirm with InsightPro. */
  depositShare: 0.3,
  /** The balance is taken this many days before arrival. TODO: confirm with InsightPro. */
  balanceDaysBefore: 14,
  /** Full refund if cancelled at least this many days before check-in. TODO: confirm with InsightPro. */
  freeCancellationDays: 14,
  year: new Date().getFullYear(),
}

export const navLinks: NavLink[] = [
  { label: 'Apartments', to: '/stays' },
  { label: 'About', to: '/about' },
  { label: 'FAQs', to: '/faqs' },
  { label: 'Contact', to: '/contact' },
]

export const footerLinks: NavLink[] = [{ label: 'Home', to: '/' }, ...navLinks]

export const policyLinks: NavLink[] = [
  { label: 'Booking terms', to: '/policies/terms' },
  { label: 'Cancellation policy', to: '/policies/cancellation' },
  { label: 'House rules', to: '/policies/house-rules' },
  { label: 'Privacy policy', to: '/policies/privacy' },
]

/** Places guests ask about, with rough times from the Jewellery Quarter. TODO: check with InsightPro. */
export const nearby = [
  { name: 'Jewellery Quarter station', time: '5 min walk' },
  { name: 'Utilita Arena Birmingham', time: '15 min walk' },
  { name: 'Birmingham New Street', time: '20 min walk' },
  { name: 'Bullring & Grand Central', time: '20 min walk' },
  { name: 'SEA LIFE Centre', time: '15 min walk' },
  { name: 'Villa Park', time: '10 min drive' },
]
