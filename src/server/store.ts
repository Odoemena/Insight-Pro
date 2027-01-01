import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import postgres from 'postgres'
import type { Activity, Db } from '../types'
import { seedDb } from './seed'

/*
 * Everything the admin manages (apartments, bookings, guests, settings…) is kept as one
 * document, read in full and written in full on each change. That is plenty for a handful of
 * apartments, and it means the rest of the app only ever uses readDb() and mutate().
 *
 * Where it is kept:
 *   DATABASE_URL set  →  the Supabase database (one row in the app_state table). Used on the
 *                        live site, where the server's own disk does not last (e.g. Vercel).
 *   not set           →  data/db.json on this machine (not in Git). Handy while developing.
 *
 * Uploaded photos follow the same rule: Supabase Storage, or data/uploads (see media.ts).
 */

export const DATA_DIR = process.env.DATA_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), 'data')
const DB_FILE = path.join(/*turbopackIgnore: true*/ DATA_DIR, 'db.json')
export const UPLOAD_DIR = path.join(/*turbopackIgnore: true*/ DATA_DIR, 'uploads')

const appendLog = (db: Db, log?: { action: string; detail: string }) => {
  if (!log) return
  const entry: Activity = { id: crypto.randomUUID(), at: new Date().toISOString(), ...log }
  db.activity = [entry, ...db.activity].slice(0, 500)
}

/* ---------- Supabase (Postgres) ---------- */

/**
 * The connection address from Supabase. Its password can be kept apart in DATABASE_PASSWORD (the
 * address then keeps Supabase's [YOUR-PASSWORD] placeholder), so symbols like @ # / in the
 * password need no escaping.
 */
export function databaseUrl() {
  const url = process.env.DATABASE_URL?.trim() ?? ''
  const password = process.env.DATABASE_PASSWORD
  return password ? url.replace('[YOUR-PASSWORD]', encodeURIComponent(password)) : url
}

let sql: postgres.Sql | null = null
const database = () =>
  (sql ??= postgres(databaseUrl(), {
    // Supabase's connection pooler (port 6543) does not keep prepared statements
    prepare: false,
    // One connection, used for one query at a time (see `exclusive`)
    max: 1,
    // Keep the connection open between clicks: opening a new one takes several trips to the
    // database, over a second from far away. (A dropped connection is reopened automatically.)
    idle_timeout: 0,
  }))
const usingDatabase = () => Boolean(process.env.DATABASE_URL?.trim())

/*
 * Supabase's transaction pooler stalls when several queries are sent down one connection at
 * once (the driver "pipelines" them), so this server sends one at a time. Each query is quick,
 * and reads that arrive together share a single query (see dbRead).
 */
let line: Promise<unknown> = Promise.resolve()
function exclusive<T>(work: () => Promise<T>): Promise<T> {
  const run = line.then(work)
  line = run.catch(() => undefined)
  return run
}

/** The document, or a fresh one (built-in apartments, no bookings) the first time */
async function readRow(): Promise<Db> {
  const rows = await database()<{ data: Db }[]>`select data from app_state where id = 1`
  if (rows[0]) return rows[0].data
  const fresh = seedDb()
  // Two first visits at once (on different servers): only one of them creates the row
  await database()`insert into app_state (id, data) values (1, ${database().json(fresh as never)}) on conflict (id) do nothing`
  return (await database()<{ data: Db }[]>`select data from app_state where id = 1`)[0].data
}

/*
 * Pages never wait for the database once this server has read it: they show the copy it holds,
 * and if that copy is more than FRESH_MS old, a fresh one is fetched in the background for the
 * next click. This server's own changes update the copy at once; changes made elsewhere
 * (another server, the other copy of the site) show on the click after they happen. A copy
 * older than STALE_MS (e.g. after the site sat unused) is never shown: that read waits.
 *
 * Saving never uses this copy: it locks and reads the real row first, so availability checks
 * and payments always work from the latest data.
 */
const FRESH_MS = 5_000
const STALE_MS = 5 * 60_000
let recent: { db: Db; at: number } | null = null
let reading: Promise<Db> | null = null

function refresh() {
  const started = Date.now()
  // Reads that arrive together share one query
  reading ??= exclusive(readRow)
    .then((db) => {
      // A change saved while this read was on its way is newer: keep that one
      if (!recent || recent.at <= started) recent = { db, at: Date.now() }
      return db
    })
    .finally(() => {
      reading = null
    })
  return reading
}

async function dbRead(): Promise<Db> {
  const age = recent ? Date.now() - recent.at : Infinity
  if (age > STALE_MS) await refresh()
  else if (age > FRESH_MS) refresh().catch((e) => console.error('Background read failed', e))
  // Each caller gets its own copy, so one changing it cannot affect another
  return structuredClone(recent!.db)
}

/**
 * The row is locked while `fn` runs, so changes made at the same moment (on this server or
 * another) wait their turn instead of overwriting each other. `fn` runs exactly once.
 */
function dbMutate<T>(fn: (db: Db) => T, log?: { action: string; detail: string }): Promise<T> {
  return exclusive(async () => {
    let saved: Db | undefined
    const result = (await database().begin(async (tx) => {
      let [row] = await tx<{ data: Db }[]>`select data from app_state where id = 1 for update`
      if (!row) {
        // The very first change, before any page was read: create the row, then lock it
        await tx`insert into app_state (id, data) values (1, ${tx.json(seedDb() as never)}) on conflict (id) do nothing`
        ;[row] = await tx<{ data: Db }[]>`select data from app_state where id = 1 for update`
      }
      const db = row.data
      const result = fn(db)
      appendLog(db, log)
      await tx`update app_state set data = ${tx.json(db as never)}, updated_at = now() where id = 1`
      saved = db
      return result
    })) as T
    // Pages on this server show the change straight away
    if (saved) recent = { db: structuredClone(saved), at: Date.now() }
    return result
  })
}

/* ---------- Local file ---------- */

let cache: { mtime: number; db: Db } | null = null
/** Changes run one after another, so two saves at once cannot overwrite each other */
let queue: Promise<unknown> = Promise.resolve()
/** The first start-up: pages read the store in parallel, so the file is created only once */
let seeding: Promise<Db> | null = null

async function load(): Promise<Db> {
  try {
    const { mtimeMs } = await stat(DB_FILE)
    if (cache && cache.mtime === mtimeMs) return cache.db
    const db = JSON.parse(await readFile(DB_FILE, 'utf8')) as Db
    cache = { mtime: mtimeMs, db }
    return db
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e
    seeding ??= (async () => {
      const db = seedDb()
      await save(db)
      return db
    })().finally(() => {
      seeding = null
    })
    return seeding
  }
}

async function save(db: Db) {
  await mkdir(DATA_DIR, { recursive: true })
  // A name of its own for each write, so two writes can never trip over the same file
  const tmp = `${DB_FILE}.${crypto.randomUUID()}.tmp`
  await writeFile(tmp, JSON.stringify(db, null, 1))
  await rename(tmp, DB_FILE)
  cache = { mtime: (await stat(DB_FILE)).mtimeMs, db }
}

/* ---------- What the rest of the app uses ---------- */

/** A copy of everything; changing it changes nothing (use mutate for that) */
export async function readDb(): Promise<Db> {
  if (usingDatabase()) return dbRead()
  await queue
  return structuredClone(await load())
}

/**
 * Change the data and save it. `log` adds a line to the activity log.
 * Whatever `fn` returns is passed back, so it can hand back a new record's id.
 */
export function mutate<T>(fn: (db: Db) => T, log?: { action: string; detail: string }): Promise<T> {
  if (usingDatabase()) return dbMutate(fn, log)
  const run = queue.then(async () => {
    const db = structuredClone(await load())
    const result = fn(db)
    appendLog(db, log)
    await save(db)
    return result
  })
  queue = run.catch(() => undefined)
  return run
}

export const newId = () => crypto.randomUUID()
export const nowISO = () => new Date().toISOString()
