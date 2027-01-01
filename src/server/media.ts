import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { UPLOAD_DIR } from './store'

/*
 * Photos uploaded in the admin. They are served by the site at /media/<folder>/<file>, wherever
 * they are kept:
 *   SUPABASE_URL and SUPABASE_SECRET_KEY set  →  the private "media" bucket in Supabase Storage
 *   not set                                   →  data/uploads on this machine
 */

export const MEDIA_TYPES: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif' }
const BUCKET = 'media'

let client: SupabaseClient | null = null
const usingStorage = () => Boolean(process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SECRET_KEY?.trim())
const storage = () =>
  (client ??= createClient(process.env.SUPABASE_URL!.trim(), process.env.SUPABASE_SECRET_KEY!.trim(), { auth: { persistSession: false } })).storage.from(BUCKET)

/** Only plain names like "the-loft/abc123.jpg": nothing that could reach outside the folder */
const safeKey = (parts: string[]) => (parts.length >= 1 && parts.every((p) => /^[a-z0-9][a-z0-9._-]*$/i.test(p) && !p.includes('..')) ? parts.join('/') : null)
const typeOf = (key: string) => MEDIA_TYPES[key.split('.').pop()?.toLowerCase() ?? '']

export async function saveUpload(folder: string, name: string, bytes: Buffer) {
  const key = safeKey([folder, name])
  const type = key && typeOf(key)
  if (!key || !type) throw new Error('Unsupported file')
  if (usingStorage()) {
    const { error } = await storage().upload(key, bytes, { contentType: type, upsert: false })
    if (error) throw new Error(`Upload failed: ${error.message}`)
  } else {
    await mkdir(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, folder), { recursive: true })
    await writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, folder, name), bytes)
  }
  return `/media/${key}`
}

export async function readUpload(parts: string[]): Promise<{ body: ArrayBuffer | Buffer; type: string } | null> {
  const key = safeKey(parts)
  const type = key && typeOf(key)
  if (!key || !type) return null
  if (usingStorage()) {
    const { data, error } = await storage().download(key)
    return error || !data ? null : { body: await data.arrayBuffer(), type }
  }
  try {
    return { body: await readFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, ...key.split('/'))), type }
  } catch {
    return null
  }
}
