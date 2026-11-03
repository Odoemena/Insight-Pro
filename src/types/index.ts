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
}

export type SearchQuery = {
  checkIn?: ISODate
  checkOut?: ISODate
  guests: number
}
