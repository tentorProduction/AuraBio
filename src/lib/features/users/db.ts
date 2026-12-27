import { validateUsername } from '@/lib/server/security/validation'
import { withSettings } from '@/lib/db/settings'
import { db, schema } from '@/lib/db'
import { hashPassword } from '@/lib/server/security/bcrypt'
import { duplicateKey, UserFacingError } from '@/lib/errors'
import { eq, sql, and, lt, gt, asc, desc, like } from 'drizzle-orm'
import { randomBytes } from 'crypto'
import { cache } from 'react'
import { redis } from '@/lib/redis'
import { resolveEffectConfig, type EffectConfig } from '@/lib/effect-config'
import type { CustomBadge } from '@/components/profile/layouts/ProfileBadges'

const userColumns = {
  id: schema.users.id,
  username: schema.users.username,
  needsUsername: schema.users.needsUsername,
  email: schema.users.email,
  ip: schema.users.ip,
  role: schema.users.role,
  emailVerified: schema.users.emailVerified,
  isPremium: schema.users.isPremium,
  hasImageHost: schema.users.hasImageHost,
  hasVerified: schema.users.hasVerified,
  hasDonator: schema.users.hasDonator,
  badgeTokens: schema.users.badgeTokens,
  aliasTokens: schema.users.aliasTokens,
  domainTokens: schema.users.domainTokens,
  usernameLoginEnabled: schema.users.usernameLoginEnabled,
  discordId: schema.users.discordId,
  discordUsername: schema.users.discordUsername,
  views: schema.users.views,
  likesCount: schema.users.likesCount,
  dislikesCount: schema.users.dislikesCount,
  passwordChangedAt: schema.users.passwordChangedAt,
  twoFactorEnabledAt: schema.users.twoFactorEnabledAt,
  createdAt: schema.users.createdAt,
  updatedAt: schema.users.updatedAt,
  settings: schema.userSettings.data,
} as const

type CreateUserInput = {
  username: string
  email: string
  password: string
  ip?: string
}

async function clearProfileExistsCache(userId: number) {
  await redis.del(`profile_exists:${userId}`).catch(() => {})
}

export async function createUser(input: CreateUserInput) {
  const username = input.username.toLowerCase().trim()
  const email = input.email.toLowerCase().trim()
  const passwordHash = await hashPassword(input.password)

  try {
    const userId = await db.transaction(async (tx) => {
      const [result] = await tx.insert(schema.users).values({
        username,
        email,
        password: passwordHash,
        ip: input.ip ?? null,
      })

      const insertedId = (result as { insertId: number }).insertId

      await tx.insert(schema.userSettings).values({ userId: insertedId })

      return insertedId
    })

    await clearProfileExistsCache(userId)
    return { userId, username }
  } catch (err: unknown) {
    const key = duplicateKey(err)
    if (key === 'users_email_unique') throw new UserFacingError('An account with that email already exists.')
    if (key === 'users_username_unique') throw new UserFacingError('That username is already taken.')
    throw err
  }
}

function hydrateUser<T extends { effectConfig?: EffectConfig | null }>(
  row: T | undefined,
): (T & EffectConfig) | null {
  if (!row) return null;
  Object.assign(row, resolveEffectConfig(row.effectConfig));
  return row as T & EffectConfig;
}

export async function getUserByEmail(email: string) {
  const result = await db
    .select(userColumns)
    .from(schema.users)
    .leftJoin(schema.userSettings, eq(schema.users.id, schema.userSettings.userId))
    .where(eq(schema.users.email, email.toLowerCase().trim()))
    .limit(1)
  return hydrateUser(result.map(withSettings)[0])
}

export async function getUserByEmailWithPassword(email: string) {
  const result = await db
    .select({
      id: schema.users.id,
      username: schema.users.username,
      email: schema.users.email,
      password: schema.users.password,
      emailVerified: schema.users.emailVerified,
      twoFactorEnabledAt: schema.users.twoFactorEnabledAt,
      usernameLoginEnabled: schema.users.usernameLoginEnabled,
    })
    .from(schema.users)
    .where(eq(schema.users.email, email.toLowerCase().trim()))
    .limit(1)
  return result[0] || null
}

export async function getUserByUsernameWithPassword(username: string) {
  const result = await db
    .select({
      id: schema.users.id,
      username: schema.users.username,
      email: schema.users.email,
      password: schema.users.password,
      emailVerified: schema.users.emailVerified,
      twoFactorEnabledAt: schema.users.twoFactorEnabledAt,
      usernameLoginEnabled: schema.users.usernameLoginEnabled,
    })
    .from(schema.users)
    .where(eq(schema.users.username, username.toLowerCase().trim()))
    .limit(1)
  return result[0] || null
}

async function getUserByUsername(username: string) {
  const result = await db
    .select(userColumns)
    .from(schema.users)
    .leftJoin(schema.userSettings, eq(schema.users.id, schema.userSettings.userId))
    .where(eq(schema.users.username, username.toLowerCase().trim()))
    .limit(1)
  return hydrateUser(result.map(withSettings)[0])
}

export const getUserById = cache(async (id: number) => {
  const result = await db
    .select(userColumns)
    .from(schema.users)
    .leftJoin(schema.userSettings, eq(schema.users.id, schema.userSettings.userId))
    .where(eq(schema.users.id, id))
    .limit(1)

  return hydrateUser(result.map(withSettings)[0])
})

export async function userHasPassword(id: number): Promise<boolean> {
  const [row] = await db
    .select({ has: sql<number>`password IS NOT NULL AND password <> ''` })
    .from(schema.users)
    .where(eq(schema.users.id, id))
    .limit(1)
  return Boolean(Number(row?.has))
}

export async function getUserForSession(id: number) {
  const result = await db
    .select({
      id: schema.users.id,
      passwordChangedAt: schema.users.passwordChangedAt,
    })
    .from(schema.users)
    .where(eq(schema.users.id, id))
    .limit(1)

  return result[0] || null
}

export async function getUserBackgrounds(userId: number): Promise<string[]> {
  const rows = await db
    .select({ url: schema.userBackgrounds.url })
    .from(schema.userBackgrounds)
    .where(eq(schema.userBackgrounds.userId, userId))
    .orderBy(asc(schema.userBackgrounds.position), asc(schema.userBackgrounds.id))
  return rows.map((r) => r.url)
}

export type FullUser = NonNullable<Awaited<ReturnType<typeof getUserById>>>;

const UNVERIFIED_GRACE_MS = 10 * 60 * 1000

export async function assertEmailAvailable(email: string) {
  const existing = await getUserByEmail(email)
  if (!existing) return

  if (!existing.emailVerified) {
    const cutoff = new Date(Date.now() - UNVERIFIED_GRACE_MS)
    if (existing.createdAt < cutoff) return
  }

  throw new UserFacingError('An account with that email already exists.')
}

export async function assertUsernameAvailable(username: string) {
  if (await getAliasOwner(username)) throw new UserFacingError('That username is already taken.')
  const existing = await getUserByUsername(username)
  if (!existing) return

  if (!existing.emailVerified) {
    const cutoff = new Date(Date.now() - UNVERIFIED_GRACE_MS)
    if (existing.createdAt < cutoff) return
  }

  throw new UserFacingError('That username is already taken.')
}

export async function deleteUnverifiedUserByEmail(email: string) {
  const cleanEmail = email.toLowerCase().trim()
  const user = await getUserByEmail(cleanEmail)
  if (!user || user.emailVerified) return

  await db
    .delete(schema.users)
    .where(and(eq(schema.users.email, cleanEmail), eq(schema.users.emailVerified, false)))
}

export async function cleanupExpiredUnverifiedUsers() {
  const cutoff = new Date(Date.now() - UNVERIFIED_GRACE_MS)
  await db
    .delete(schema.users)
    .where(
      and(
        eq(schema.users.emailVerified, false),
        lt(schema.users.createdAt, cutoff)
      )
    )
}

export async function countRecentUnverifiedByIp(ip: string, windowMs = UNVERIFIED_GRACE_MS) {
  const cutoff = new Date(Date.now() - windowMs)
  const rows = await db
    .select({ count: sql<number>`count(*)` })
    .from(schema.users)
    .where(
      and(
        eq(schema.users.ip, ip),
        eq(schema.users.emailVerified, false),
        gt(schema.users.createdAt, cutoff)
      )
    )
  return Number(rows[0]?.count ?? 0)
}

export async function markEmailVerified(email: string) {
  await db
    .update(schema.users)
    .set({ emailVerified: true })
    .where(eq(schema.users.email, email.toLowerCase().trim()))
}

export async function getUserByDiscordId(discordId: string) {
  const result = await db
    .select(userColumns)
    .from(schema.users)
    .leftJoin(schema.userSettings, eq(schema.users.id, schema.userSettings.userId))
    .where(eq(schema.users.discordId, discordId))
    .limit(1)
  return hydrateUser(result.map(withSettings)[0])
}

type UpsertDiscordUserInput = {
  discordId: string
  discordUsername: string
  email?: string
  emailVerified?: boolean
  ip?: string
}

export async function upsertDiscordUser(input: UpsertDiscordUserInput): Promise<number> {
  const { discordId, discordUsername, email, emailVerified, ip } = input

  const byDiscord = await getUserByDiscordId(discordId)
  if (byDiscord) {
    await db
      .update(schema.users)
      .set({ discordUsername })
      .where(eq(schema.users.id, byDiscord.id))
    return byDiscord.id
  }

  if (email) {
    const byEmail = await getUserByEmail(email)
    if (byEmail && byEmail.emailVerified) {
      await db
        .update(schema.users)
        .set({ discordId, discordUsername, emailVerified: emailVerified ?? true })
        .where(eq(schema.users.id, byEmail.id))
      return byEmail.id
    }
    if (byEmail && emailVerified) await deleteUnverifiedUserByEmail(email)
  }

  return createProviderUser({ email: email ?? null, discordId, discordUsername, emailVerified: emailVerified ?? false, ip: ip ?? null })
}

/** The account for an email address a sign-in provider has proven. `wanted` is used as username if free. */
export async function upsertEmailUser(email: string, ip?: string, wanted?: string | null): Promise<number> {
  const clean = email.toLowerCase().trim()
  const existing = await getUserByEmail(clean)
  if (existing?.emailVerified) return existing.id
  if (existing) await deleteUnverifiedUserByEmail(clean)

  const name = wanted?.toLowerCase().trim()
  const free = name && !validateUsername(name) && (await assertUsernameAvailable(name).then(() => true, () => false))
  return createProviderUser({ email: clean, emailVerified: true, ip: ip ?? null }, free ? name : undefined)
}

/** Creates an account without a password. Without a username the person picks one on first visit. */
async function createProviderUser(values: Partial<typeof schema.users.$inferInsert>, chosen?: string): Promise<number> {
  const placeholder = () => `user_${randomBytes(5).toString('hex')}`
  let username = chosen ?? placeholder()
  let attempt = 0

  while (true) {
    try {
      const insertId = await db.transaction(async (tx) => {
        const [result] = await tx.insert(schema.users).values({ ...values, username, password: null, needsUsername: username !== chosen })
        const id = (result as { insertId: number }).insertId
        await tx.insert(schema.userSettings).values({ userId: id })
        return id
      })
      await clearProfileExistsCache(insertId)
      return insertId
    } catch (err: unknown) {
      if (duplicateKey(err) === 'users_username_unique') {
        username = placeholder()
        if (++attempt > 10) throw new Error('Could not generate a unique username.')
        continue
      }
      throw err
    }
  }
}

export async function updatePassword(email: string, passwordUnhashed: string) {
  const passwordHash = await hashPassword(passwordUnhashed)
  const emailClean = email.toLowerCase().trim()
  await db
    .update(schema.users)
    .set({ password: passwordHash, passwordChangedAt: new Date(Date.now() + 1000) })
    .where(eq(schema.users.email, emailClean))
  try {
    const { redis } = await import('@/lib/redis')
    const [row] = await db.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.email, emailClean)).limit(1)
    if (row) {
      let cursor = '0'
      do {
        const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', `sess:${row.id}:*`, 'COUNT', 100)
        cursor = nextCursor
        if (keys.length) await redis.del(...keys)
      } while (cursor !== '0')
    }
  } catch {}
}

interface AnalyticsRow { view_date?: string | Date; count: string | number; }

export interface RawViewBin {
  d: string;
  c: number;
}

export async function getAnalyticsData(userId: number): Promise<RawViewBin[]> {
  const rows = await db.execute(sql`
    SELECT view_date, count
    FROM profile_views
    WHERE user_id = ${userId} AND view_date >= date('now', '-29 days')
    ORDER BY view_date ASC
  `)

  const resultRows = (rows as unknown as [AnalyticsRow[]])[0]
  if (!Array.isArray(resultRows)) return []

  return resultRows.map(row => {
    const dString = row.view_date instanceof Date
      ? row.view_date.toISOString().split('T')[0]
      : typeof row.view_date === 'string'
        ? row.view_date.split('T')[0]
        : String(row.view_date)

    return {
      d: dString,
      c: Number(row.count)
    }
  })
}

export async function getHourlyViews(userId: number): Promise<RawViewBin[]> {
  const rows = await db.execute(sql`
    SELECT strftime('%Y-%m-%dT%H', view_hour) AS h, count
    FROM profile_views_hourly
    WHERE user_id = ${userId} AND view_hour > datetime('now', '-24 hours')
    ORDER BY view_hour ASC
  `)
  const resultRows = (rows as unknown as [{ h: string; count: string | number }[]])[0]
  if (!Array.isArray(resultRows)) return []
  return resultRows.map((r) => ({ d: String(r.h), c: Number(r.count) }))
}

export interface DeviceStats {
  ios: number;
  android: number;
  windows: number;
  mac: number;
  other: number;
}

export async function getDeviceStats(userId: number): Promise<DeviceStats> {
  const rows = await db.execute(sql`
    SELECT 
      SUM(ios_count) as ios, 
      SUM(android_count) as android,
      SUM(windows_count) as windows,
      SUM(mac_count) as mac,
      SUM(other_count) as other
    FROM profile_views
    WHERE user_id = ${userId} AND view_date >= date('now', '-29 days')
  `)

  const resultRows = (rows as unknown as [{ ios: number | null, android: number | null, windows: number | null, mac: number | null, other: number | null }[]])[0]
  if (!Array.isArray(resultRows) || resultRows.length === 0) {
    return { ios: 0, android: 0, windows: 0, mac: 0, other: 0 }
  }

  return {
    ios: Number(resultRows[0].ios) || 0,
    android: Number(resultRows[0].android) || 0,
    windows: Number(resultRows[0].windows) || 0,
    mac: Number(resultRows[0].mac) || 0,
    other: Number(resultRows[0].other) || 0
  }
}

export type CountryViewStat = { country: string; count: number };

export async function getCountryViewStats(userId: number): Promise<CountryViewStat[]> {
  try {
    const rows = await db
      .select({ country: schema.profileViewCountries.country, count: schema.profileViewCountries.count })
      .from(schema.profileViewCountries)
      .where(eq(schema.profileViewCountries.userId, userId))
      .orderBy(desc(schema.profileViewCountries.count));
    return rows
      .map((r) => ({ country: String(r.country).toUpperCase(), count: Number(r.count) || 0 }))
      .filter((r) => /^[A-Z]{2}$/.test(r.country) && r.count > 0);
  } catch (e) {
    console.error("[getCountryViewStats] failed:", e);
    return [];
  }
}

export async function getCustomBadges(userId: number): Promise<CustomBadge[]> {
  const rows = await db
    .select({ id: schema.userBadges.badgeId, name: schema.userBadges.customName, iconUrl: schema.userBadges.customIconUrl })
    .from(schema.userBadges)
    .where(and(eq(schema.userBadges.userId, userId), like(schema.userBadges.badgeId, 'custom-%')))
    .orderBy(asc(schema.userBadges.createdAt), asc(schema.userBadges.id))
  return rows.map((r) => ({ id: r.id, name: r.name ?? 'Custom', iconUrl: r.iconUrl ?? '' }))
}

export async function getAliasOwner(alias: string): Promise<{ userId: number; username: string } | null> {
  const [row] = await db
    .select({ userId: schema.userAliases.userId, username: schema.users.username })
    .from(schema.userAliases)
    .innerJoin(schema.users, eq(schema.users.id, schema.userAliases.userId))
    .where(eq(schema.userAliases.alias, alias.toLowerCase().trim()))
    .limit(1)
  return row ?? null
}

export async function getUserAliases(userId: number) {
  return db
    .select({ id: schema.userAliases.id, alias: schema.userAliases.alias, createdAt: schema.userAliases.createdAt })
    .from(schema.userAliases)
    .where(eq(schema.userAliases.userId, userId))
    .orderBy(asc(schema.userAliases.createdAt), asc(schema.userAliases.id))
}

export async function getEquippedBadgeIds(userId: number): Promise<string[]> {
  const rows = await db
    .select({ badgeId: schema.userBadges.badgeId })
    .from(schema.userBadges)
    .where(and(eq(schema.userBadges.userId, userId), eq(schema.userBadges.equipped, true)))
    .orderBy(asc(schema.userBadges.sortOrder), asc(schema.userBadges.equippedAt), asc(schema.userBadges.id))
  return rows.map((r) => r.badgeId)
}

