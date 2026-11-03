import type { Photo, Stay } from '../types'
import { photoSizes } from './photoSizes'

/*
 * The apartments. Built in for now; once the admin is connected these come from the database
 * and this file is only the fallback.
 *
 * TODO (from InsightPro): nightly rates, weekend rates, cleaning fees and minimum stays below
 * are placeholders until the real figures are confirmed.
 */

/** A listing photo in /public/stays/<slug>/, available 480, 960 and 1200px wide */
function photo(slug: string, n: string, alt: string): Photo {
  const base = `/stays/${slug}/${n}`
  const [width, height] = photoSizes[slug]?.[n] ?? [1200, 900]
  const sizes = [480, 960, 1200].filter((w) => w <= width || w === 480)
  return {
    src: `${base}@960.webp`,
    srcSet: sizes.map((w) => `${base}@${w}.webp ${Math.min(w, width)}w`).join(', '),
    width,
    height,
    alt,
  }
}

/** The photos in order; `lead` moves a mix of rooms to the front, since the first five fill the photo grid */
const gallery = (slug: string, items: [string, string][], lead: string[] = []) =>
  [...lead.map((n) => items.find(([m]) => m === n)!), ...items.filter(([m]) => !lead.includes(m))].map(([n, alt]) => photo(slug, n, alt))

/*
 * Booked nights for the preview, so the calendars show how taken dates look.
 * SAMPLE ONLY: replaced by real bookings and the Airbnb calendar in stage 2.
 */
const sampleBooked = {
  loft: [
    { from: '2026-11-13', to: '2026-11-16' },
    { from: '2026-11-27', to: '2026-11-30' },
    { from: '2026-12-23', to: '2026-12-28' },
  ],
  quarter: [
    { from: '2026-11-06', to: '2026-11-09' },
    { from: '2026-11-20', to: '2026-11-24' },
    { from: '2026-12-11', to: '2026-12-14' },
  ],
  terracotta: [
    { from: '2026-11-14', to: '2026-11-17' },
    { from: '2026-12-04', to: '2026-12-07' },
  ],
  residence: [
    { from: '2026-11-09', to: '2026-11-14' },
    { from: '2026-12-18', to: '2026-12-22' },
  ],
}

const commonRules = ['No smoking anywhere in the apartment', 'No parties or events', 'Quiet hours from 10pm to 7am']

export const stays: Stay[] = [
  {
    slug: 'the-loft',
    name: 'The Loft',
    tagline: 'Luxury one-bedroom with a 75-inch TV',
    area: 'Jewellery Quarter, Birmingham',
    summary:
      'A warm, modern one-bedroom with exposed brick, a huge corner sofa and a 75-inch smart TV, in a building with a lift and its own car park.',
    description: [
      'Exposed brick, soft lighting and a corner sofa big enough for the whole group set the tone in this stylish one-bedroom apartment. Film nights are on the 75-inch smart TV; there is a proper desk for working days, and a breakfast bar with a fully equipped kitchen behind it.',
      'The bedroom has a double bed with premium bedding and a single bed alongside it, so the flat sleeps up to four. The bathroom is sleek and modern with a walk-in shower.',
      'You are in the heart of the Jewellery Quarter, with cafés, restaurants and historic streets outside the door, Utilita Arena close by and the city centre an easy walk away.',
    ],
    highlights: [
      { title: 'Parking on site', body: 'Free spaces in the building’s own multistorey car park.' },
      { title: '75-inch smart TV', body: 'Stream your shows on a cinema-sized screen.' },
      { title: 'Room to work', body: 'A dedicated desk and chair, with fast WiFi.' },
    ],
    guests: 4,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    amenities: [
      'wifi', 'parking', 'self-check-in', 'workspace', 'tv', 'kitchen', 'dishwasher', 'washer', 'dryer', 'coffee',
      'heating', 'linen', 'toiletries', 'iron', 'lift', 'luggage', 'long-stays', 'cleaning', 'pets', 'smoke-alarm', 'co-alarm',
    ],
    perfectFor: ['Couples', 'Business stays', 'Long stays', 'Concert weekends'],
    pricing: { nightly: 95, weekend: 110, cleaningFee: 35, minNights: 2 },
    location: { lat: 52.49125, lng: -1.91151 },
    rating: { score: 4.61, count: 44, source: 'Airbnb' },
    houseRules: [...commonRules, 'Pets welcome'],
    cover: photo('the-loft', '02', 'Living room with a grey corner sofa, orange cushions and framed prints'),
    gallery: gallery('the-loft', [
      ['02', 'Living room with a grey corner sofa, orange cushions and framed prints'],
      ['01', 'Open living space with exposed brick and a corner sofa'],
      ['10', 'Living room with soft wall lights and a patterned rug'],
      ['12', 'The living room from the window side'],
      ['07', 'Evening view across the living room to the kitchen'],
      ['13', '75-inch smart TV on a white media unit'],
      ['04', 'Desk and office chair for working from home'],
      ['17', 'Breakfast bar with stools in front of the kitchen'],
      ['24', 'TV area and breakfast bar'],
      ['05', 'Bedroom with a double bed, a single bed and mustard throws'],
      ['26', 'Double bed with a velvet headboard'],
      ['28', 'Bedroom with the double and single beds'],
      ['31', 'Double bed made up with fresh towels'],
      ['25', 'Fitted wardrobes in the bedroom'],
      ['23', 'Hallway with a chest of drawers'],
      ['33', 'Walk-in shower with a glass screen'],
      ['34', 'Bathroom with shower, basin and toilet'],
      ['36', 'Basin and round mirror'],
      ['39', 'Shower with toiletries'],
      ['41', 'Entrance hall'],
    ], ['02', '05', '17', '13', '33']),
    booked: sampleBooked.loft,
  },
  {
    slug: 'the-quarter',
    name: 'The Quarter',
    tagline: 'Bright two-bedroom with free parking',
    area: 'Jewellery Quarter, Birmingham',
    summary:
      'A spacious, light two-bedroom with an open-plan living and dining space, two smart TVs and keyless check-in.',
    description: [
      'This modern two-bedroom flat is made for spreading out. The open-plan living room has a sofa, two smart TVs and a dining table, with a fully equipped kitchen alongside.',
      'Two bedrooms with three beds sleep the group comfortably, and the bathroom has a bath as well as a separate shower. Keyless entry means you can arrive when it suits you.',
      'Bullring, the SEA LIFE Centre and Utilita Arena are all within easy reach, and there is free on-street parking for up to 24 hours outside, or paid parking at around £4.50 a day.',
    ],
    highlights: [
      { title: 'Self check-in', body: 'Keyless entry with a secure code, for a flexible arrival.' },
      { title: 'Free parking', body: 'Free on-street parking for up to 24 hours.' },
      { title: 'Made for groups', body: 'Three beds, a big dining table and two smart TVs.' },
    ],
    guests: 6,
    bedrooms: 2,
    beds: 3,
    bathrooms: 1,
    amenities: [
      'wifi', 'parking', 'self-check-in', 'workspace', 'tv', 'kitchen', 'dishwasher', 'washer', 'coffee', 'heating',
      'bath', 'toiletries', 'hairdryer', 'iron', 'long-stays', 'pets', 'smoke-alarm',
    ],
    perfectFor: ['Families', 'Contractors', 'Friends’ weekends'],
    pricing: { nightly: 110, weekend: 125, cleaningFee: 40, minNights: 2 },
    location: { lat: 52.4874, lng: -1.91008 },
    rating: { score: 4.3, count: 23, source: 'Airbnb' },
    houseRules: [...commonRules, 'Pets welcome'],
    cover: photo('the-quarter', '01', 'Open-plan living room and kitchen with a dining table and smart TV'),
    gallery: gallery('the-quarter', [
      ['01', 'Open-plan living room and kitchen with a dining table and smart TV'],
      ['02', 'Living area with a sofa, dining bench and round mirror'],
      ['07', 'Living room with a smart TV and coffee table'],
      ['03', 'Kitchen with a dining table for four'],
      ['15', 'Dining table laid for dinner'],
      ['16', 'Kitchen with fridge freezer, oven and washing machine'],
      ['22', 'Kettle, toaster and microwave on the worktop'],
      ['09', 'Double bedroom with a terracotta feature wall'],
      ['10', 'Double bed with soft pink bedding'],
      ['04', 'Second bedroom with a double and a single bed'],
      ['13', 'Second bedroom in soft daylight'],
      ['08', 'Bathroom with a bath and a separate shower'],
      ['05', 'Walk-in shower'],
      ['06', 'Bright bathroom with frosted window'],
      ['11', 'Electric shower'],
      ['17', 'Hallway'],
      ['12', 'The building from the street'],
      ['19', 'The street in the Jewellery Quarter'],
    ], ['01', '09', '03', '04', '08']),
    booked: sampleBooked.quarter,
  },
  {
    slug: 'the-terracotta',
    name: 'The Terracotta',
    tagline: 'Warm two-bedroom near Utilita Arena',
    area: 'Jewellery Quarter, Birmingham',
    summary:
      'Terracotta walls, a deep orange sofa and four beds across two bedrooms: a cosy base for groups heading to the arena.',
    description: [
      'Warm terracotta walls and soft grey make this two-bedroom flat feel like a hug after a long day. The open-plan living room has a deep orange sofa, a smart TV and a kitchen with everything you need to cook.',
      'There are four beds across two bedrooms, fresh linen, extra pillows and blankets, and a bathroom with a bath and a separate shower. A washing machine and tumble dryer make longer stays easy.',
      'Utilita Arena is a short walk away for concerts and events, and you are minutes from Bullring and the SEA LIFE Centre. Park for free on the street for up to 24 hours.',
    ],
    highlights: [
      { title: 'Near Utilita Arena', body: 'Walk to concerts and events, and back again after.' },
      { title: 'Sleeps the group', body: 'Four beds across two bedrooms.' },
      { title: 'Self check-in', body: 'Keyless entry with a secure code.' },
    ],
    guests: 6,
    bedrooms: 2,
    beds: 4,
    bathrooms: 1,
    amenities: [
      'wifi', 'parking', 'self-check-in', 'workspace', 'tv', 'kitchen', 'dishwasher', 'washer', 'dryer', 'coffee', 'heating',
      'bath', 'linen', 'toiletries', 'hairdryer', 'iron', 'long-stays', 'cleaning', 'pets', 'smoke-alarm', 'co-alarm',
    ],
    perfectFor: ['Concert trips', 'Groups', 'Families'],
    pricing: { nightly: 115, weekend: 130, cleaningFee: 40, minNights: 2 },
    location: { lat: 52.48841, lng: -1.91265 },
    rating: { score: 4.15, count: 20, source: 'Airbnb' },
    houseRules: [...commonRules, 'Pets welcome'],
    cover: photo('the-terracotta', '02', 'Living room with terracotta walls, an orange sofa and open-plan kitchen'),
    gallery: gallery('the-terracotta', [
      ['02', 'Living room with terracotta walls, an orange sofa and open-plan kitchen'],
      ['07', 'Open-plan living room with a smart TV and dining area'],
      ['05', 'Kitchen and living area in warm evening light'],
      ['04', 'Roman-numeral wall clock above a floating shelf'],
      ['06', 'Framed prints on a terracotta wall'],
      ['03', 'Double bedroom with an arched mirror'],
      ['09', 'Double bed with rust cushions and rolled towels'],
      ['11', 'Second bedroom with two beds'],
      ['19', 'Second bedroom with wooden floor'],
      ['20', 'Double bedroom from the doorway'],
      ['08', 'Bathroom with a bath, shower and fresh towels'],
      ['18', 'Walk-in shower'],
      ['10', 'Electric shower'],
      ['16', 'Hallway with framed prints'],
      ['13', 'The building from the street'],
      ['21', 'Framed Branston Street sign'],
    ], ['02', '03', '07', '11', '08']),
    booked: sampleBooked.terracotta,
  },
  {
    slug: 'the-residence',
    name: 'The Residence',
    tagline: 'Spacious three-bedroom for families and groups',
    area: 'Jewellery Quarter, Birmingham',
    summary:
      'Three bedrooms, a big teal sofa and a dining table for the whole group, close to New Street Station and the arena.',
    description: [
      'A large, stylish flat for families, groups and contractors. Gather on the big teal sofa in the airy living room, eat together at the dining table, and cook in a fully equipped kitchen.',
      'Three bedrooms with four beds give everyone their own space, with fresh linen and towels in each. Board games are on hand for quiet nights in.',
      'You are minutes from Utilita Arena, Bullring, the SEA LIFE Centre and LEGOLAND Discovery Centre, with Birmingham New Street Station close by. Park for free on the street for a day, or pay around £4.50 a day.',
    ],
    highlights: [
      { title: 'Three bedrooms', body: 'Room for everyone, with four beds in all.' },
      { title: 'Great for contractors', body: 'Long stays welcome, with a washing machine and kitchen.' },
      { title: 'Free parking', body: 'Free on-street parking for a day.' },
    ],
    guests: 6,
    bedrooms: 3,
    beds: 4,
    bathrooms: 1,
    amenities: [
      'wifi', 'parking', 'self-check-in', 'tv', 'kitchen', 'dishwasher', 'washer', 'coffee', 'dining', 'heating', 'bath',
      'linen', 'toiletries', 'hairdryer', 'iron', 'games', 'luggage', 'long-stays', 'cleaning', 'smoke-alarm', 'co-alarm',
    ],
    perfectFor: ['Families', 'Group trips', 'Contractors'],
    pricing: { nightly: 140, weekend: 160, cleaningFee: 50, minNights: 2 },
    location: { lat: 52.48951, lng: -1.90832 },
    rating: { score: 4.35, count: 20, source: 'Airbnb' },
    houseRules: commonRules,
    cover: photo('the-residence', '01', 'Living room with a teal corner sofa, orange cushions and a wall clock'),
    gallery: gallery('the-residence', [
      ['01', 'Living room with a teal corner sofa, orange cushions and a wall clock'],
      ['11', 'Living room and kitchen with a smart TV'],
      ['16', 'Living area with a teal sofa and wood-panelled TV wall'],
      ['03', 'Dining table set with dark plates'],
      ['02', 'Double bedroom with a navy feature wall'],
      ['05', 'Navy bedroom with a smart TV and clothes rail'],
      ['08', 'Double bed with teal cushions'],
      ['07', 'Twin bedroom in forest green'],
      ['04', 'Single bedroom with a long mirror and shelves'],
      ['10', 'Third bedroom'],
      ['13', 'Bedroom with a sage throw'],
      ['14', 'Shower room'],
      ['12', 'Walk-in shower'],
      ['17', 'Bedside table with a lamp'],
    ], ['01', '02', '03', '07', '14']),
    booked: sampleBooked.residence,
  },
]

export const findStay = (slug: string) => stays.find((s) => s.slug === slug)

/** Combined guest rating across all apartments (weighted by number of reviews) */
export const overallRating = (() => {
  const rated = stays.filter((s) => s.rating)
  const count = rated.reduce((n, s) => n + s.rating!.count, 0)
  const score = rated.reduce((sum, s) => sum + s.rating!.score * s.rating!.count, 0) / count
  return { score: Math.round(score * 100) / 100, count }
})()
