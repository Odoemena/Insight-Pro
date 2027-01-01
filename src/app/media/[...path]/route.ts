import { readUpload } from '../../../server/media'

/*
 * Photos uploaded in the admin, from Supabase Storage or data/uploads (see server/media.ts).
 * Each file has a unique name and never changes, so browsers may keep it for a year.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const file = await readUpload((await params).path)
  if (!file) return new Response('Not found', { status: 404 })
  return new Response(file.body as BodyInit, {
    headers: { 'Content-Type': file.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  })
}
