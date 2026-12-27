import { cookies } from 'next/headers'
import { eq } from 'drizzle-orm'
import { db, schema } from '@/lib/db'
import { locked } from '@/lib/store'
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
  await locked(`settings:${userId}`, async () => {
    const [row] = await db
      .select({ data: schema.userSettings.data })
      .from(schema.userSettings)
      .where(eq(schema.userSettings.userId, userId))
    const data = { ...row?.data, ...changes } as Partial<Settings>
    await db
      .insert(schema.userSettings)
      .values({ userId, data })
      .onConflictDoUpdate({ target: schema.userSettings.userId, set: { data } })
  })
  // Readable by the page, so that other open tabs can tell their copy is old (StaleTabGuard).
  try {
    ;(await cookies()).set('settings_rev', String(Date.now()), { path: '/', sameSite: 'lax' })
  } catch {
    // No request to answer, for example a timed job.
  }
}
