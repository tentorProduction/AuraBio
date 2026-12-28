import { cookies } from 'next/headers'
import { sql } from 'drizzle-orm'
import { db, schema } from '@/lib/db'
import { SETTING_DEFAULTS, type Settings } from './settings-shape'

export type { Settings }

// A user without a settings row has every setting empty, as a left join would give.
const EMPTY = Object.fromEntries(Object.keys(SETTING_DEFAULTS).map((key) => [key, null])) as Settings

export const readSettings = (data?: Partial<Settings> | null): Settings =>
  data ? { ...SETTING_DEFAULTS, ...data } : EMPTY

/** Replaces a row's `settings` value with the settings themselves. */
export function withSettings<T extends { settings: Partial<Settings> | null }>({ settings, ...row }: T) {
  return { ...row, ...readSettings(settings) }
}

/** Creates or updates a user's settings. `undefined` values leave the stored setting alone. */
export async function saveSettings(userId: number, patch: object = {}) {
  const changes = Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined))
  // One statement, so one trip to the database, and two saves at once cannot undo each other.
  // SQLite functions take few arguments, so the keys go in by tens.
  const keys = Object.keys(changes).filter((key) => /^\w+$/.test(key))
  let data = 'user_settings.data'
  for (let i = 0; i < keys.length; i += 10) {
    data = `json_set(${data}, ${keys.slice(i, i + 10).map((key) => `'$.${key}', json(excluded.data -> '$.${key}')`).join(', ')})`
  }
  await db
    .insert(schema.userSettings)
    .values({ userId, data: changes as Partial<Settings> })
    .onConflictDoUpdate({ target: schema.userSettings.userId, set: { data: sql.raw(data) } })
  // Readable by the page, so that other open tabs can tell their copy is old (StaleTabGuard).
  try {
    ;(await cookies()).set('settings_rev', String(Date.now()), { path: '/', sameSite: 'lax' })
  } catch {
    // No request to answer, for example a timed job.
  }
}
