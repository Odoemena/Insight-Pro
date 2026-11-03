/*
 * Form submissions. STAGE 1 PREVIEW: nothing is stored yet. Once the database is connected
 * (stage 2) these save to it and the admin sees them; until then they only pretend to succeed,
 * so the site must not go live before that.
 */

export type Subscriber = { name: string; email: string; consent: true }
export type ContactMessage = { name: string; email: string; phone: string; stay: string; message: string }

const pause = () => new Promise((r) => setTimeout(r, 700))

export async function subscribe(input: Subscriber) {
  await pause()
  console.info('[preview] newsletter sign-up, not saved yet', input)
}

export async function sendMessage(input: ContactMessage) {
  await pause()
  console.info('[preview] contact message, not saved yet', input)
}
