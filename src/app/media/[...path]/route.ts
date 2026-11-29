import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { UPLOAD_DIR } from '../../../server/store'

/*
 * Photos uploaded in the admin. They live in data/uploads rather than public/, because files
 * added to public/ after the site is built are not served.
 */

const TYPES: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif' }

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path
  const file = path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR, ...parts)
  const type = TYPES[path.extname(file).toLowerCase()]
  // Never read outside the uploads folder
  if (!type || !file.startsWith(path.resolve(/*turbopackIgnore: true*/ UPLOAD_DIR) + path.sep)) return new Response('Not found', { status: 404 })
  try {
    const body = await readFile(file)
    return new Response(body, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' } })
  } catch {
    return new Response('Not found', { status: 404 })
  }
}
