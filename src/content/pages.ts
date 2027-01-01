import { site } from './site'

/*
 * Words for the FAQs, About and policy pages.
 * TODO (from InsightPro): the policies are a starting draft; deposit, balance and cancellation
 * terms must be confirmed before launch.
 */

export const faqs: { group: string; items: { q: string; a: string }[] }[] = [
  {
    group: 'Booking',
    items: [
      {
        q: 'Why book direct instead of on Airbnb?',
        a: 'Booking here means no platform service fees, so you pay less for the same apartment. You also deal with us directly, from your first question to check-out.',
      },
      {
        q: 'How do I know the dates are really free?',
        a: 'We keep this calendar up to date, and the dates you can pick are checked against every booking we hold. While you pay, the dates are held for you so nobody else can take them.',
      },
      {
        q: 'Can I pay a deposit instead of the full amount?',
        a: `Yes. You can pay in full, or pay a ${Math.round(site.depositShare * 100)}% deposit now and the balance ${site.balanceDaysBefore} days before you arrive. We take the balance automatically from the same card, and we email you before we do.`,
      },
      {
        q: 'How do I pay?',
        a: 'By debit or credit card, Apple Pay or Google Pay, through Stripe’s secure checkout. We never see or store your card details.',
      },
      {
        q: 'Is there a minimum stay?',
        a: 'Most apartments have a two-night minimum. The calendar shows the minimum for your dates and will not let you pick fewer nights.',
      },
    ],
  },
  {
    group: 'Your stay',
    items: [
      {
        q: 'What time are check-in and check-out?',
        a: `Check-in is from ${site.checkInFrom} and check-out is by ${site.checkOutBy}. If you need to arrive earlier or leave later, ask us and we will do our best.`,
      },
      {
        q: 'How do I get in?',
        a: 'Every apartment has self check-in. About 3 days before you arrive, we email your arrival guide with the address, directions, parking, Wi-Fi and your door code. Booking last minute? It comes straight after you pay.',
      },
      {
        q: 'Is there parking?',
        a: 'Yes. The Loft has free spaces in the building’s own car park. The other apartments have free on-street parking for up to 24 hours, with paid on-street parking at around £4.50 a day.',
      },
      {
        q: 'Are towels and bed linen provided?',
        a: 'Yes, fresh linen and towels are ready for you, along with shampoo, body wash and kitchen basics.',
      },
      {
        q: 'Can I bring my pet?',
        a: 'Pets are welcome in The Loft, The Quarter and The Terracotta. Please mention your pet when you book.',
      },
      {
        q: 'Do you welcome contractors and long stays?',
        a: 'Very much so. Every apartment has a kitchen and washing machine, and several have a desk. Get in touch for stays of a month or more.',
      },
    ],
  },
  {
    group: 'Changes and cancellations',
    items: [
      {
        q: 'Can I change my dates?',
        a: 'Get in touch as soon as you can. If the apartment is free on your new dates we will move your booking and adjust the price.',
      },
      {
        q: 'What if I need to cancel?',
        a: 'See our cancellation policy for the full details. Refunds go back to the card you paid with.',
      },
    ],
  },
]

export const about = {
  intro:
    'InsightPro is a small Birmingham company with a simple idea: apartments you would be happy to stay in yourself, looked after properly, and easy to book.',
  story: [
    'Our apartments sit in the Jewellery Quarter, one of the most characterful corners of the city, with its red-brick workshops, independent cafés and quick links to the centre.',
    'Each one is furnished with care, cleaned to a hotel standard between guests and stocked with everything you need, from fresh linen to a fully equipped kitchen. Families, contractors, concert-goers and long-stay guests all make themselves at home with us.',
    'When you book direct, you talk to the people who look after your apartment, not a call centre, and you pay no platform fees.',
  ],
  values: [
    { title: 'Spotless, every time', body: 'Professionally cleaned between every stay, with fresh linen and towels.' },
    { title: 'Easy arrivals', body: 'Self check-in with a door code, and an arrival guide emailed before you travel.' },
    { title: 'A real person to talk to', body: 'Questions before or during your stay go straight to us.' },
    { title: 'Honest prices', body: 'No platform fees. The one-off cleaning fee is shown next to every price, before you pay.' },
  ],
}

export type PolicyDoc = { title: string; updated: string; intro: string; sections: { heading: string; body: string[] }[] }

const deposit = `${Math.round(site.depositShare * 100)}%`

export const policies: Record<string, PolicyDoc> = {
  terms: {
    title: 'Booking terms',
    updated: 'November 2026',
    intro: `These terms apply when you book an apartment directly with ${site.legalName}. By completing a booking you agree to them.`,
    sections: [
      {
        heading: 'Your booking',
        body: [
          'A booking is confirmed once payment (in full, or the deposit) has been received and you have our confirmation email.',
          'The person who books must be 18 or over and stay in the apartment. The number of guests must not exceed the maximum shown for the apartment.',
        ],
      },
      {
        heading: 'Paying',
        body: [
          'Prices are in pounds sterling and include the cleaning fee shown at checkout. Payments are processed securely by Stripe.',
          `If you choose to pay a deposit, ${deposit} of the total is taken when you book and the balance is taken automatically ${site.balanceDaysBefore} days before arrival. Bookings made within ${site.balanceDaysBefore} days of arrival are paid in full.`,
          'If the balance cannot be taken we will contact you. If it remains unpaid 48 hours later, the booking may be cancelled under the cancellation policy.',
        ],
      },
      {
        heading: 'During your stay',
        body: [
          `Check-in is from ${site.checkInFrom} and check-out is by ${site.checkOutBy}. Please follow the house rules and leave the apartment in a reasonable condition.`,
          'You are responsible for any damage caused during your stay beyond normal wear and tear.',
        ],
      },
      {
        heading: 'If we have to cancel',
        body: [
          'In the rare event that we cannot provide your apartment, we will offer you a comparable apartment or a full refund.',
        ],
      },
    ],
  },
  cancellation: {
    title: 'Cancellation policy',
    updated: 'November 2026',
    intro: 'We know plans change. This is how cancellations and refunds work for direct bookings.',
    sections: [
      {
        heading: 'Cancelling your booking',
        body: [
          `Free cancellation up to ${site.freeCancellationDays} days before check-in: you receive a full refund.`,
          `Between ${site.freeCancellationDays} and 7 days before check-in: you receive a 50% refund.`,
          'Within 7 days of check-in: the booking is non-refundable.',
          'The cleaning fee is refunded in full for any cancellation before check-in.',
        ],
      },
      {
        heading: 'How refunds are paid',
        body: [
          'Refunds go back to the card you paid with. They usually appear within 5 to 10 working days, depending on your bank.',
        ],
      },
      {
        heading: 'Leaving early',
        body: ['Nights not used after check-in are not refunded.'],
      },
    ],
  },
  'house-rules': {
    title: 'House rules',
    updated: 'November 2026',
    intro: 'A few simple rules so every guest, and our neighbours, enjoy their stay.',
    sections: [
      {
        heading: 'Arrival and departure',
        body: [`Check-in from ${site.checkInFrom}.`, `Check-out by ${site.checkOutBy}.`, 'Your door code is in the arrival guide we email about 3 days before you arrive, or straight after you pay if you book last minute.'],
      },
      {
        heading: 'In the apartment',
        body: [
          'No smoking or vaping anywhere inside.',
          'No parties or events.',
          'Quiet hours from 10pm to 7am.',
          'Only registered guests may stay overnight.',
          'Pets only in apartments marked as pet-friendly, and please mention them when you book.',
        ],
      },
      {
        heading: 'When you leave',
        body: ['Load and start the dishwasher, take rubbish to the bins, and leave the keys or door as described in your guide.'],
      },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    updated: 'November 2026',
    intro: `${site.legalName} respects your privacy. This policy explains what personal information we collect, why, and your rights under UK data protection law (UK GDPR).`,
    sections: [
      {
        heading: 'What we collect',
        body: [
          'When you book: your name, email, phone number, the dates and guests of your stay and any message you send us.',
          'When you join our mailing list: your name and email, and the fact that you agreed to hear from us.',
          'Payments are handled by Stripe. We never see or store your full card details.',
        ],
      },
      {
        heading: 'Why we use it',
        body: [
          'To manage your booking, send confirmations, receipts and arrival information, and to help during your stay (contract).',
          'To send offers and updates, only if you have opted in (consent). You can unsubscribe at any time from any email.',
          'To meet our legal and accounting obligations.',
        ],
      },
      {
        heading: 'Who we share it with',
        body: [
          'Only the services that help us run bookings: our payment provider (Stripe), our email provider and our hosting providers. We never sell your data.',
        ],
      },
      {
        heading: 'How long we keep it',
        body: ['Booking records are kept for six years for accounting purposes. Mailing list details are kept until you unsubscribe.'],
      },
      {
        heading: 'Your rights',
        body: [
          `You can ask to see, correct or delete your information, or object to how we use it, by emailing ${site.email}. You can also complain to the Information Commissioner’s Office (ico.org.uk).`,
        ],
      },
    ],
  },
}
