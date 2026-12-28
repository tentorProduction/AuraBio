import { integer, sqliteTable, text, uniqueIndex, index, AnySQLiteColumn } from 'drizzle-orm/sqlite-core'

import { relations, sql } from 'drizzle-orm'
import type { Settings } from './settings-shape'

const now = sql`(unixepoch())`

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username', { length: 32 }).notNull().unique(),
  needsUsername: integer('needs_username', { mode: 'boolean' }).default(false).notNull(),
  email: text('email', { length: 255 }).unique(),
  password: text('password', { length: 255 }),
  ip: text('ip', { length: 45 }),
  role: text('role', { enum: ['user', 'admin', 'moderator'] }).default('user').notNull(),
  emailVerified: integer('email_verified', { mode: 'boolean' }).default(false).notNull(),
  isPremium: integer('is_premium', { mode: 'boolean' }).default(false).notNull(),
  hasImageHost: integer('is_image_host', { mode: 'boolean' }).default(false).notNull(),
  hasVerified: integer('is_verified', { mode: 'boolean' }).default(false).notNull(),
  hasDonator: integer('is_donator', { mode: 'boolean' }).default(false).notNull(),
  badgeTokens: integer('badge_tokens').default(0).notNull(),
  aliasTokens: integer('alias_tokens').default(0).notNull(),
  domainTokens: integer('domain_tokens').default(0).notNull(),
  profileDomainId: integer('profile_domain_id'),
  imageDomainId: integer('image_domain_id'),
  discordId: text('discord_id', { length: 32 }).unique(),
  discordUsername: text('discord_username', { length: 32 }),
  views: integer('views').default(0).notNull(),
  likesCount: integer('likes_count').default(0).notNull(),
  dislikesCount: integer('dislikes_count').default(0).notNull(),
  usernameLoginEnabled: integer('username_login_enabled', { mode: 'boolean' }).default(false).notNull(),
  passwordChangedAt: integer('password_changed_at', { mode: 'timestamp' }),
  twoFactorSecret: text('two_factor_secret', { length: 255 }),
  twoFactorEnabledAt: integer('two_factor_enabled_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(now).$onUpdate(() => new Date()).notNull(),
}, (table) => ({
  unverifiedCleanupIdx: index('unverified_cleanup_idx').on(table.emailVerified, table.createdAt),
  unverifiedIpIdx: index('unverified_ip_idx').on(table.ip, table.emailVerified, table.createdAt),
}))

export const userSettings = sqliteTable('user_settings', {
  userId: integer('user_id').primaryKey().references(() => users.id, { onDelete: 'cascade' }),
  data: text('data', { mode: 'json' }).$type<Partial<Settings>>().notNull().default({}),
})

export const usersRelations = relations(users, ({ one, many }) => ({
  settings: one(userSettings, {
    fields: [users.id],
    references: [userSettings.userId],
  }),
  backgrounds: many(userBackgrounds),
  commentsAuthored: many(profileComments, { relationName: 'comment_author' }),
  profileComments: many(profileComments, { relationName: 'profile_comments' }),
  likes: many(commentLikes),
  feedbackReceived: many(profileFeedback, { relationName: 'feedback_received' }),
  feedbackGiven: many(profileFeedback, { relationName: 'feedback_given' }),
}))

export const userSettingsRelations = relations(userSettings, ({ one }) => ({
  user: one(users, {
    fields: [userSettings.userId],
    references: [users.id],
  }),
}))

export const otpTokens = sqliteTable('otp_tokens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email', { length: 255 }).notNull(),
  token: text('token', { length: 60 }).notNull(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  emailIdx: index('otp_tokens_email_idx').on(table.email),
}))

export const verificationTokens = sqliteTable('verification_tokens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email', { length: 255 }).notNull(),
  token: text('token', { length: 64 }).notNull().unique(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  emailIdx: index('verification_tokens_email_idx').on(table.email),
}))

export const passwordResetTokens = sqliteTable('password_reset_tokens', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email', { length: 255 }).notNull(),
  token: text('token', { length: 64 }).notNull().unique(),
  expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  emailIdx: index('password_reset_tokens_email_idx').on(table.email),
}))

export const profileViews = sqliteTable('profile_views', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  viewDate: text('view_date').notNull(),
  count: integer('count').default(1).notNull(),
  iosCount: integer('ios_count').default(0).notNull(),
  androidCount: integer('android_count').default(0).notNull(),
  windowsCount: integer('windows_count').default(0).notNull(),
  macCount: integer('mac_count').default(0).notNull(),
  otherCount: integer('other_count').default(0).notNull(),
}, (table) => ({
  userDateIdx: uniqueIndex('user_date_idx').on(table.userId, table.viewDate),
  viewDateIdx: index('view_date_idx').on(table.viewDate),
}))

export const profileViewsHourly = sqliteTable('profile_views_hourly', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  viewHour: text('view_hour').notNull(),
  count: integer('count').default(1).notNull(),
}, (table) => ({
  userHourIdx: uniqueIndex('user_hour_idx').on(table.userId, table.viewHour),
  viewHourIdx: index('view_hour_idx').on(table.viewHour),
}))

export const profileViewCountries = sqliteTable('profile_view_countries', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  country: text('country', { length: 2 }).notNull(),
  count: integer('count').default(0).notNull(),
}, (table) => ({
  userCountryIdx: uniqueIndex('user_country_idx').on(table.userId, table.country),
}))

export const profileComments = sqliteTable('profile_comments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  profileId: integer('profile_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  authorId: integer('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  content: text('content', { length: 200 }).notNull(),
  isPinned: integer('is_pinned', { mode: 'boolean' }).default(false).notNull(),
  likesCount: integer('likes_count').default(0).notNull(),
  replyToId: integer('reply_to_id').references((): AnySQLiteColumn => profileComments.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(now).$onUpdate(() => new Date()).notNull(),
}, (table) => ({
  profileIdIdx: index('profile_id_idx').on(table.profileId),
  authorIdIdx: index('author_id_idx').on(table.authorId),
  replyToIdIdx: index('reply_to_id_idx').on(table.replyToId),
  profileDateIdx: index('profile_date_idx').on(table.profileId, table.createdAt),
}))

export const commentLikes = sqliteTable('comment_likes', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  commentId: integer('comment_id').notNull().references(() => profileComments.id, { onDelete: 'cascade' }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userCommentIdx: uniqueIndex('user_comment_idx').on(table.commentId, table.userId),
}))

export const profileCommentsRelations = relations(profileComments, ({ one, many }) => ({
  author: one(users, {
    fields: [profileComments.authorId],
    references: [users.id],
    relationName: 'comment_author',
  }),
  profile: one(users, {
    fields: [profileComments.profileId],
    references: [users.id],
    relationName: 'profile_comments',
  }),
  likes: many(commentLikes),
}))

export const commentLikesRelations = relations(commentLikes, ({ one }) => ({
  comment: one(profileComments, {
    fields: [commentLikes.commentId],
    references: [profileComments.id],
  }),
  user: one(users, {
    fields: [commentLikes.userId],
    references: [users.id],
  }),
}))

export const profileFeedback = sqliteTable('profile_feedback', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  receiverId: integer('receiver_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  giverId: integer('giver_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type', { enum: ['like', 'dislike'] }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  feedbackIdx: uniqueIndex('feedback_idx').on(table.receiverId, table.giverId),
  giverIdx: index('giver_idx').on(table.giverId),
}))

export const profileFeedbackRelations = relations(profileFeedback, ({ one }) => ({
  receiver: one(users, {
    fields: [profileFeedback.receiverId],
    references: [users.id],
    relationName: 'feedback_received',
  }),
  giver: one(users, {
    fields: [profileFeedback.giverId],
    references: [users.id],
    relationName: 'feedback_given',
  }),
}))

export const userBadges = sqliteTable('user_badges', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  badgeId: text('badge_id', { length: 32 }).notNull(),
  equipped: integer('equipped', { mode: 'boolean' }).default(false).notNull(),
  equippedAt: integer('equipped_at', { mode: 'timestamp' }),
  sortOrder: integer('sort_order').default(0).notNull(),
  customName: text('custom_name', { length: 32 }),
  customIconUrl: text('custom_icon_url', { length: 255 }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userBadgeIdx: uniqueIndex('user_badge_idx').on(table.userId, table.badgeId),
  userEquippedIdx: index('user_equipped_idx').on(table.userId, table.equipped),
}))

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
  user: one(users, {
    fields: [userBadges.userId],
    references: [users.id],
  }),
}))

export const userPasskeys = sqliteTable('user_passkeys', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  credentialId: text('credential_id', { length: 512 }).notNull().unique(),
  publicKey: text('public_key').notNull(),
  counter: integer('counter').default(0).notNull(),
  transports: text('transports', { length: 255 }),
  name: text('name', { length: 64 }).notNull(),
  lastUsedAt: integer('last_used_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userIdx: index('user_passkeys_user_idx').on(table.userId),
}))

export const userAliases = sqliteTable('user_aliases', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  alias: text('alias', { length: 32 }).notNull().unique(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userIdx: index('user_aliases_user_idx').on(table.userId),
}))

export const userDomains = sqliteTable('user_domains', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  hostname: text('hostname', { length: 253 }).notNull().unique(),
  type: text('type', { enum: ['profile', 'image_host'] }).notNull(),
  visibility: text('visibility', { enum: ['private', 'public'] }).notNull(),
  status: text('status', { enum: ['pending', 'active'] }).default('pending').notNull(),
  cfId: text('cf_id', { length: 64 }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userIdx: index('user_domains_user_idx').on(table.userId),
}))

export const userBackgrounds = sqliteTable('user_backgrounds', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  url: text('url').notNull(),
  position: integer('position').default(0).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userPositionIdx: index('user_position_idx').on(table.userId, table.position),
}))

export const userBackgroundsRelations = relations(userBackgrounds, ({ one }) => ({
  user: one(users, {
    fields: [userBackgrounds.userId],
    references: [users.id],
  }),
}))

export const imageHostFiles = sqliteTable('image_host_files', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  url: text('url', { length: 255 }).notNull(),
  storageId: text('storage_id', { length: 128 }),
  passwordHash: text('password_hash', { length: 255 }),
  name: text('name', { length: 255 }).notNull(),
  size: integer('size').notNull(),
  kind: text('kind', { enum: ['image', 'video'] }).notNull(),
  favorite: integer('favorite', { mode: 'boolean' }).default(false).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userUrlIdx: uniqueIndex('image_host_files_user_url_unique').on(table.userId, table.url),
  urlIdx: uniqueIndex('image_host_files_url_unique').on(table.url),
  storageIdx: index('image_host_files_storage_idx').on(table.storageId),
  userCreatedIdx: index('image_host_files_user_created_idx').on(table.userId, table.createdAt),
  userFavoriteIdx: index('image_host_files_user_favorite_idx').on(table.userId, table.favorite),
}))

export const imageHostFilesRelations = relations(imageHostFiles, ({ one }) => ({
  user: one(users, {
    fields: [imageHostFiles.userId],
    references: [users.id],
  }),
}))

export const imageHostActivity = sqliteTable('image_host_activity', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  action: text('action', { enum: ['upload', 'delete', 'favorite', 'unfavorite', 'lock', 'unlock'] }).notNull(),
  kind: text('kind', { enum: ['image', 'video'] }).notNull(),
  name: text('name', { length: 255 }).notNull(),
  size: integer('size').notNull(),
  url: text('url', { length: 255 }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userCreatedIdx: index('image_host_activity_user_created_idx').on(table.userId, table.createdAt),
  userActionCreatedIdx: index('image_host_activity_user_action_created_idx').on(table.userId, table.action, table.createdAt),
}))

export const processedPaymentEvents = sqliteTable('processed_payment_events', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  provider: text('provider', { length: 16 }).notNull(),
  eventId: text('event_id', { length: 128 }).notNull(),
  userId: integer('user_id'),
  plan: text('plan', { length: 32 }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  providerEventIdx: uniqueIndex('processed_payment_events_provider_event_idx').on(table.provider, table.eventId),
  planCreatedIdx: index('processed_payment_events_plan_created_idx').on(table.plan, table.createdAt),
}))

export const templates = sqliteTable('templates', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => users.id, { onDelete: 'cascade' }),
  slug: text('slug', { length: 80 }).notNull().unique(),
  name: text('name', { length: 64 }).notNull(),
  thumbnailUrl: text('thumbnail_url'),
  config: text('config', { mode: 'json' }).$type<Record<string, unknown>>().notNull(),
  isPublic: integer('is_public', { mode: 'boolean' }).default(true).notNull(),
  useCount: integer('use_count').default(0).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).default(now).$onUpdate(() => new Date()).notNull(),
}, (table) => ({
  userIdx: index('templates_user_idx').on(table.userId),
  userNameIdx: uniqueIndex('templates_user_name_idx').on(table.userId, sql`lower(${table.name})`),
  createdIdx: index('templates_created_idx').on(table.createdAt),
}))

export const templatesRelations = relations(templates, ({ one }) => ({
  user: one(users, { fields: [templates.userId], references: [users.id] }),
}))

export const templateFavorites = sqliteTable('template_favorites', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  templateId: integer('template_id').notNull().references(() => templates.id, { onDelete: 'cascade' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userTemplateIdx: uniqueIndex('template_fav_user_template_idx').on(table.userId, table.templateId),
  templateIdx: index('template_fav_template_idx').on(table.templateId),
}))

export const templateFavoritesRelations = relations(templateFavorites, ({ one }) => ({
  user: one(users, { fields: [templateFavorites.userId], references: [users.id] }),
  template: one(templates, { fields: [templateFavorites.templateId], references: [templates.id] }),
}))

/** PCs and browsers that may set the "doing now" card. Only the hash of each device's key is kept. */
export const activityDevices = sqliteTable('activity_devices', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash', { length: 64 }).notNull().unique(),
  source: text('source', { enum: ['pc', 'web'] }).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).default(now).notNull(),
}, (table) => ({
  userIdx: index('activity_devices_user_idx').on(table.userId),
}))

export const schema = {
  activityDevices,
  users,
  userSettings,
  templates,
  templateFavorites,
  otpTokens,
  verificationTokens,
  passwordResetTokens,
  profileViews,
  profileViewsHourly,
  profileViewCountries,
  profileComments,
  commentLikes,
  profileFeedback,
  userBadges,
  userAliases,
  userDomains,
  userPasskeys,
  userBackgrounds,
  imageHostFiles,
  imageHostActivity,
  processedPaymentEvents,
  usersRelations,
  userSettingsRelations,
  templatesRelations,
  templateFavoritesRelations,
  profileCommentsRelations,
  commentLikesRelations,
  profileFeedbackRelations,
  userBadgesRelations,
  userBackgroundsRelations,
  imageHostFilesRelations,
}

export type User = typeof users.$inferSelect;
