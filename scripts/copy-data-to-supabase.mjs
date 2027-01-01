/*
 * Copies this machine's admin data (data/db.json) and uploaded photos (data/uploads) to Supabase.
 * Run from the project folder, with the Supabase settings in .env.local:
 *
 *   node --env-file=.env.local scripts/copy-data-to-supabase.mjs
 *
 * It refuses to replace data that is already in Supabase unless you add --replace.
 */
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { createClient } from '@supabase/supabase-js'
import postgres from 'postgres'

const replace = process.argv.includes('--replace')
const dataDir = process.env.DATA_DIR || path.join(process.cwd(), 'data')
const { DATABASE_URL, SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env
if (!DATABASE_URL) throw new Error('DATABASE_URL is not set in .env.local')

// The password may be kept apart in DATABASE_PASSWORD (see src/server/store.ts)
const url = process.env.DATABASE_PASSWORD ? DATABASE_URL.trim().replace('[YOUR-PASSWORD]', encodeURIComponent(process.env.DATABASE_PASSWORD)) : DATABASE_URL.trim()
const sql = postgres(url, { prepare: false, max: 1 })
try {
  const db = JSON.parse(await readFile(path.join(dataDir, 'db.json'), 'utf8'))
  const [existing] = await sql`select updated_at from app_state where id = 1`
  if (existing && !replace) {
    console.log(`Supabase already has data (last changed ${existing.updated_at.toISOString()}). Nothing copied. Add --replace to overwrite it.`)
  } else {
    await sql`insert into app_state (id, data) values (1, ${sql.json(db)})
              on conflict (id) do update set data = excluded.data, updated_at = now()`
    console.log(`Copied data: ${db.stays.length} apartments, ${db.bookings.length} bookings, ${db.messages.length} messages, ${db.subscribers.length} subscribers.`)
  }

  const uploads = path.join(dataDir, 'uploads')
  const files = await readdir(uploads, { recursive: true, withFileTypes: true }).catch(() => [])
  const photos = files.filter((f) => f.isFile())
  if (photos.length && SUPABASE_URL && SUPABASE_SECRET_KEY) {
    const bucket = createClient(SUPABASE_URL.trim(), SUPABASE_SECRET_KEY.trim(), { auth: { persistSession: false } }).storage.from('media')
    for (const f of photos) {
      const full = path.join(f.parentPath ?? f.path, f.name)
      const key = path.relative(uploads, full).split(path.sep).join('/')
      const type = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif' }[key.split('.').pop().toLowerCase()]
      const { error } = await bucket.upload(key, await readFile(full), { contentType: type, upsert: true })
      console.log(error ? `  ✗ ${key}: ${error.message}` : `  ✓ ${key}`)
    }
  } else {
    console.log(photos.length ? 'Photos not copied: SUPABASE_URL and SUPABASE_SECRET_KEY are not set.' : 'No uploaded photos to copy.')
  }
} finally {
  await sql.end()
}
