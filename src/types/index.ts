/** A date with no time or time zone, written YYYY-MM-DD (e.g. "2026-11-14"). */
export type ISODate = string

export type Photo = {
  src: string
  /** Responsive sizes as an <img srcset> value; the browser picks the smallest that looks sharp */
  srcSet?: string
  /** Natural size, so the space is kept before the photo arrives */
  width?: number
  height?: number
  alt: string
}

export type NavLink = {
  label: string
  to: string
}

export type AmenityKey =
  | 'wifi'
  | 'parking'
  | 'self-check-in'
  | 'workspace'
  | 'kitchen'
  | 'washer'
  | 'dryer'
  | 'dishwasher'
  | 'tv'
  | 'heating'
  | 'bath'
  | 'linen'
  | 'toiletries'
  | 'hairdryer'
  | 'iron'
  | 'coffee'
  | 'lift'
  | 'pets'
  | 'long-stays'
  | 'luggage'
  | 'cleaning'
  | 'smoke-alarm'
  | 'co-alarm'
  | 'games'
  | 'dining'

export type Pricing = {
  /** Price per night, Sunday to Thursday nights, in pounds */
  nightly: number
  /** Friday and Saturday nights; falls back to `nightly` */
  weekend?: number
  /** One-off cleaning fee per stay, in pounds */
  cleaningFee: number
  minNights: number
  /** Date-range overrides (Christmas, big events); later ranges win */
  seasons?: { from: ISODate; to: ISODate; nightly: number; label: string }[]
}

export type Stay = {
  slug: string
  name: string
  /** One line under the name */
  tagline: string
  area: string
  summary: string
  description: string[]
  highlights: { title: string; body: string }[]
  guests: number
  bedrooms: number
  beds: number
  bathrooms: number
  amenities: AmenityKey[]
  perfectFor: string[]
  pricing: Pricing
  /** Approximate position: the exact address is shared once a booking is confirmed */
  location: { lat: number; lng: number }
  rating?: { score: number; count: number; source: string }
  houseRules: string[]
  cover: Photo
  gallery: Photo[]
  /** Nights already taken, [check-in, check-out) */
  booked: { from: ISODate; to: ISODate }[]
  /** Booking rules for this stay (Settings plus any override); the built-in defaults when missing */
  policy?: Policy
  /** Published guest reviews, newest first */
  reviews?: { name: string; rating: number; title?: string; body: string; stayedOn?: ISODate; reply?: string }[]
}

export type SearchQuery = {
  checkIn?: ISODate
  checkOut?: ISODate
  guests: number
}

/* ------------------------------------------------------------------------------------------
 * Admin data. Kept in the store (src/server/store.ts); the public site only ever sees stays
 * that are live, with their booked nights worked out from bookings and blocked dates.
 * ---------------------------------------------------------------------------------------- */

/** Booking rules. Set once in Settings; a property can override any of them. */
export type Policy = {
  checkInFrom: string
  checkOutBy: string
  /** Share of the total taken now when a guest chooses to pay a deposit, 0–1 */
  depositShare: number
  /** The balance is taken this many days before arrival */
  balanceDaysBefore: number
  /** Full refund if cancelled at least this many days before check-in */
  freeCancellationDays: number
}

export type StayStatus = 'live' | 'hidden'

/** A property as the admin keeps it: no booked nights (those come from bookings and blocks) */
export type StayRecord = Omit<Stay, 'booked' | 'policy'> & {
  status: StayStatus
  /** Only the rules that differ from Settings */
  policyOverride?: Partial<Policy>
  /**
   * Private: emailed to guests about 3 days before check-in, never shown on the website.
   * The guide is only sent once the address and door code are filled in.
   */
  arrivalGuide?: ArrivalGuide
  /** Airbnb (or any iCal) calendar: dates booked there are closed here. Private. */
  calendarSync?: CalendarSync
  createdAt: string
  updatedAt: string
}

export type ArrivalGuide = {
  address: string
  doorCode: string
  wifiName: string
  wifiPassword: string
  parking: string
  directions: string
  notes: string
}

export type CalendarSync = {
  /** The "export calendar" link from Airbnb (Listing › Availability › Connect calendars) */
  importUrl: string
  /** Nights taken on the other site, [from, to), as of the last sync */
  ranges: { from: ISODate; to: ISODate }[]
  syncedAt?: string
  /** Why the last sync failed; cleared when one works */
  error?: string
}

export type BookingStatus = 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled' | 'no-show'
export type PaymentStatus = 'unpaid' | 'deposit' | 'paid' | 'refunded'
export type BookingSource = 'direct' | 'phone' | 'airbnb' | 'booking.com' | 'other'

export type Booking = {
  id: string
  /** Shown to guests, e.g. IP-1042 */
  ref: string
  staySlug: string
  checkIn: ISODate
  checkOut: ISODate
  guests: number
  guest: { firstName: string; lastName: string; email: string; phone: string }
  source: BookingSource
  status: BookingStatus
  payment: PaymentStatus
  /** What the guest pays, in pounds, after any discount */
  total: number
  /** Taken so far */
  paid: number
  /** Price worked out from the rates at the time of booking, before discount or override */
  quotedTotal: number
  /** True when the admin set the total by hand */
  priceOverridden?: boolean
  promoCode?: string
  discount?: number
  arrival?: string
  /** From the guest */
  guestNotes?: string
  /** Team only */
  notes?: string
  createdAt: string
  updatedAt: string
  cancelledAt?: string
  /**
   * Online bookings: while the guest is on Stripe's payment page, the booking is pending and
   * holds the dates until this time. After it, the dates are free again if nothing was paid.
   */
  holdUntil?: string
  /** Set for bookings paid online */
  stripe?: {
    sessionId: string
    paymentIntentId?: string
    /** Kept for deposit bookings, so the balance can be taken from the saved card later */
    customerId?: string
    paymentMethodId?: string
    /** What the guest chose to pay at booking */
    plan: 'full' | 'deposit'
    /** The balance payment, once taken (from the saved card, or by the guest through a link) */
    balancePaymentIntentId?: string
    /** When the site last tried to take the balance from the saved card */
    balanceTriedAt?: string
    /** Why that failed, shown in the admin until the balance is paid */
    balanceProblem?: string
  }
  /** Secret part of the guest's "pay your balance" link */
  payToken?: string
  /** When the arrival guide (address, door code, Wi-Fi) was emailed */
  arrivalGuideSentAt?: string
  /** Money given back so far, in pounds (through Stripe for online payments) */
  refunded?: number
  /** After check-out the guest is emailed a link to review their stay */
  reviewRequestedAt?: string
  /** Secret part of that review link */
  reviewToken?: string
  /** When the guest sent their review (one per booking) */
  reviewedAt?: string
}

/** Dates closed to bookings: owner use, maintenance, deep clean */
export type Block = { id: string; staySlug: string; from: ISODate; to: ISODate; reason: string; createdAt: string }

export type ReviewStatus = 'pending' | 'published' | 'hidden'
export type Review = {
  id: string
  staySlug: string
  name: string
  /** 1 to 5 */
  rating: number
  title?: string
  body: string
  stayedOn?: ISODate
  status: ReviewStatus
  reply?: string
  createdAt: string
}

export type Promo = {
  id: string
  code: string
  kind: 'percent' | 'fixed'
  /** Percent off (1–100) or pounds off */
  value: number
  description?: string
  validFrom?: ISODate
  validTo?: ISODate
  minNights?: number
  maxUses?: number
  uses: number
  /** Empty means every property */
  staySlugs: string[]
  active: boolean
  createdAt: string
}

export type MessageStatus = 'new' | 'read' | 'archived'
export type Message = { id: string; name: string; email: string; phone: string; stay: string; message: string; status: MessageStatus; createdAt: string }

export type Subscriber = { id: string; name: string; email: string; source: string; createdAt: string; unsubscribed?: boolean }

export type Settings = {
  business: {
    email: string
    phone: string
    whatsapp: string
    instagram: string
    /** e.g. "within 2 hours, 8am to 10pm"; shown on the Contact page and the host card */
    replyTime?: string
    /** Company details for the footer (UK companies must show these on their website) */
    legalName?: string
    companyNumber?: string
    registeredIn?: string
    registeredOffice?: string
  }
  /** "Meet your host" on the About and apartment pages; hidden until a name is set */
  host?: { name: string; intro: string; photo: string }
  policy: Policy
  bookings: {
    /** Off: guests can browse but not book; they see `closedMessage` */
    accepting: boolean
    closedMessage: string
    /** Furthest ahead a guest can book, in days */
    horizonDays: number
  }
  /** A strip across the top of every public page */
  announcement: { enabled: boolean; text: string; link: string }
}

export type Activity = { id: string; at: string; action: string; detail: string }

export type Db = {
  version: 1
  stays: StayRecord[]
  bookings: Booking[]
  blocks: Block[]
  reviews: Review[]
  promos: Promo[]
  messages: Message[]
  subscribers: Subscriber[]
  settings: Settings
  activity: Activity[]
  /** Next booking number */
  nextRef: number
}
