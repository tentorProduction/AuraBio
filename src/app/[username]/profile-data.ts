import { withSettings } from '@/lib/db/settings'
import { db } from '@/lib/db'
import { users, userSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { cache } from 'react'
import { unstable_cache, revalidateTag, revalidatePath } from 'next/cache'

export const profileCacheTag = (username: string) => `profile:${username.toLowerCase().trim()}`

export function revalidateProfile(username: string) {
  if (!username) return
  revalidateTag(profileCacheTag(username), { expire: 0 })
  revalidatePath(`/${username}`)
}

const queryProfileRows = (username: string) =>
  db
    .select({
      settings: userSettings.data,
      id: users.id,
      username: users.username,
      views: users.views,
      likesCount: users.likesCount,
      dislikesCount: users.dislikesCount,
      createdAt: users.createdAt,
      isPremium: users.isPremium,
    })
    .from(users)
    .leftJoin(userSettings, eq(users.id, userSettings.userId))
    .where(eq(users.username, username))
    .limit(1).then((rows) => rows.map(withSettings))

export const getProfileRows = cache((username: string) => {
  const key = username.toLowerCase().trim()
  return unstable_cache(
    () => queryProfileRows(key),
    ['profile-rows', key],
    { tags: [profileCacheTag(key)] }
  )()
})
