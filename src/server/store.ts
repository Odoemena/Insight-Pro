import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Activity, Db } from '../types'
import { seedDb } from './seed'

/*
 * STAGE 1 STORE: everything the admin manages, kept in one JSON file (data/db.json, not in
 * Git). It is written in full on each change, which is fine for a handful of apartments.
 *
 * This works on a normal server or your own machine, but not on hosts whose disk is wiped on
 * each deploy (e.g. Vercel). Stage 2 swaps this file for the database; nothing else changes,
 * because the rest of the app only uses readDb() and mutate().
 */

export const DATA_DIR = process.env.DATA_DIR ?? path.join(/*turbopackIgnore: true*/ process.cwd(), 'data')
const DB_FILE = path.join(/*turbopackIgnore: true*/ DATA_DIR, 'db.json')
export const UPLOAD_DIR = path.join(/*turbopackIgnore: true*/ DATA_DIR, 'uploads')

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

/** A copy of everything; changing it changes nothing (use mutate for that) */
export async function readDb(): Promise<Db> {
  await queue
  return structuredClone(await load())
}

/**
 * Change the data and save it. `log` adds a line to the activity log.
 * Whatever `fn` returns is passed back, so it can hand back a new record's id.
 */
export function mutate<T>(fn: (db: Db) => T, log?: { action: string; detail: string }): Promise<T> {
  const run = queue.then(async () => {
    const db = structuredClone(await load())
    const result = fn(db)
    if (log) {
      const entry: Activity = { id: crypto.randomUUID(), at: new Date().toISOString(), ...log }
      db.activity = [entry, ...db.activity].slice(0, 500)
    }
    await save(db)
    return result
  })
  queue = run.catch(() => undefined)
  return run
}

export const newId = () => crypto.randomUUID()
export const nowISO = () => new Date().toISOString()
