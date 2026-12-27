CREATE TABLE `comment_likes` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`comment_id` integer NOT NULL,
	`user_id` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`comment_id`) REFERENCES `profile_comments`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_comment_idx` ON `comment_likes` (`comment_id`,`user_id`);--> statement-breakpoint
CREATE TABLE `image_host_activity` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`action` text NOT NULL,
	`kind` text NOT NULL,
	`name` text(255) NOT NULL,
	`size` integer NOT NULL,
	`url` text(255),
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `image_host_activity_user_created_idx` ON `image_host_activity` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `image_host_activity_user_action_created_idx` ON `image_host_activity` (`user_id`,`action`,`created_at`);--> statement-breakpoint
CREATE TABLE `image_host_files` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`url` text(255) NOT NULL,
	`storage_id` text(128),
	`password_hash` text(255),
	`name` text(255) NOT NULL,
	`size` integer NOT NULL,
	`kind` text NOT NULL,
	`favorite` integer DEFAULT false NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `image_host_files_user_url_unique` ON `image_host_files` (`user_id`,`url`);--> statement-breakpoint
CREATE UNIQUE INDEX `image_host_files_url_unique` ON `image_host_files` (`url`);--> statement-breakpoint
CREATE INDEX `image_host_files_storage_idx` ON `image_host_files` (`storage_id`);--> statement-breakpoint
CREATE INDEX `image_host_files_user_created_idx` ON `image_host_files` (`user_id`,`created_at`);--> statement-breakpoint
CREATE INDEX `image_host_files_user_favorite_idx` ON `image_host_files` (`user_id`,`favorite`);--> statement-breakpoint
CREATE TABLE `otp_tokens` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text(255) NOT NULL,
	`token` text(60) NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `otp_tokens_email_idx` ON `otp_tokens` (`email`);--> statement-breakpoint
CREATE TABLE `password_reset_tokens` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text(255) NOT NULL,
	`token` text(64) NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `password_reset_tokens_token_unique` ON `password_reset_tokens` (`token`);--> statement-breakpoint
CREATE INDEX `password_reset_tokens_email_idx` ON `password_reset_tokens` (`email`);--> statement-breakpoint
CREATE TABLE `processed_payment_events` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`provider` text(16) NOT NULL,
	`event_id` text(128) NOT NULL,
	`user_id` integer,
	`plan` text(32),
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `processed_payment_events_provider_event_idx` ON `processed_payment_events` (`provider`,`event_id`);--> statement-breakpoint
CREATE INDEX `processed_payment_events_plan_created_idx` ON `processed_payment_events` (`plan`,`created_at`);--> statement-breakpoint
CREATE TABLE `profile_comments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`profile_id` integer NOT NULL,
	`author_id` integer NOT NULL,
	`content` text(200) NOT NULL,
	`is_pinned` integer DEFAULT false NOT NULL,
	`likes_count` integer DEFAULT 0 NOT NULL,
	`reply_to_id` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`profile_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`reply_to_id`) REFERENCES `profile_comments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `profile_id_idx` ON `profile_comments` (`profile_id`);--> statement-breakpoint
CREATE INDEX `author_id_idx` ON `profile_comments` (`author_id`);--> statement-breakpoint
CREATE INDEX `reply_to_id_idx` ON `profile_comments` (`reply_to_id`);--> statement-breakpoint
CREATE INDEX `profile_date_idx` ON `profile_comments` (`profile_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `profile_feedback` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`receiver_id` integer NOT NULL,
	`giver_id` integer NOT NULL,
	`type` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`receiver_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`giver_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `feedback_idx` ON `profile_feedback` (`receiver_id`,`giver_id`);--> statement-breakpoint
CREATE INDEX `giver_idx` ON `profile_feedback` (`giver_id`);--> statement-breakpoint
CREATE TABLE `profile_view_countries` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`country` text(2) NOT NULL,
	`count` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_country_idx` ON `profile_view_countries` (`user_id`,`country`);--> statement-breakpoint
CREATE TABLE `profile_views` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`view_date` text NOT NULL,
	`count` integer DEFAULT 1 NOT NULL,
	`ios_count` integer DEFAULT 0 NOT NULL,
	`android_count` integer DEFAULT 0 NOT NULL,
	`windows_count` integer DEFAULT 0 NOT NULL,
	`mac_count` integer DEFAULT 0 NOT NULL,
	`other_count` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_date_idx` ON `profile_views` (`user_id`,`view_date`);--> statement-breakpoint
CREATE INDEX `view_date_idx` ON `profile_views` (`view_date`);--> statement-breakpoint
CREATE TABLE `profile_views_hourly` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`view_hour` text NOT NULL,
	`count` integer DEFAULT 1 NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_hour_idx` ON `profile_views_hourly` (`user_id`,`view_hour`);--> statement-breakpoint
CREATE INDEX `view_hour_idx` ON `profile_views_hourly` (`view_hour`);--> statement-breakpoint
CREATE TABLE `template_favorites` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`template_id` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`template_id`) REFERENCES `templates`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `template_fav_user_template_idx` ON `template_favorites` (`user_id`,`template_id`);--> statement-breakpoint
CREATE INDEX `template_fav_template_idx` ON `template_favorites` (`template_id`);--> statement-breakpoint
CREATE TABLE `templates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer,
	`slug` text(80) COLLATE NOCASE NOT NULL,
	`name` text(64) NOT NULL,
	`thumbnail_url` text,
	`config` text NOT NULL,
	`is_public` integer DEFAULT true NOT NULL,
	`use_count` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `templates_slug_unique` ON `templates` (`slug`);--> statement-breakpoint
CREATE INDEX `templates_user_idx` ON `templates` (`user_id`);--> statement-breakpoint
CREATE INDEX `templates_created_idx` ON `templates` (`created_at`);--> statement-breakpoint
CREATE TABLE `user_aliases` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`alias` text(32) COLLATE NOCASE NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_aliases_alias_unique` ON `user_aliases` (`alias`);--> statement-breakpoint
CREATE INDEX `user_aliases_user_idx` ON `user_aliases` (`user_id`);--> statement-breakpoint
CREATE TABLE `user_backgrounds` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`url` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `user_position_idx` ON `user_backgrounds` (`user_id`,`position`);--> statement-breakpoint
CREATE TABLE `user_badges` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`badge_id` text(32) NOT NULL,
	`equipped` integer DEFAULT false NOT NULL,
	`equipped_at` integer,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`custom_name` text(32),
	`custom_icon_url` text(255),
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_badge_idx` ON `user_badges` (`user_id`,`badge_id`);--> statement-breakpoint
CREATE INDEX `user_equipped_idx` ON `user_badges` (`user_id`,`equipped`);--> statement-breakpoint
CREATE TABLE `user_domains` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`hostname` text(253) COLLATE NOCASE NOT NULL,
	`type` text NOT NULL,
	`visibility` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`cf_id` text(64),
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_domains_hostname_unique` ON `user_domains` (`hostname`);--> statement-breakpoint
CREATE INDEX `user_domains_user_idx` ON `user_domains` (`user_id`);--> statement-breakpoint
CREATE TABLE `user_passkeys` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`credential_id` text(512) NOT NULL,
	`public_key` text NOT NULL,
	`counter` integer DEFAULT 0 NOT NULL,
	`transports` text(255),
	`name` text(64) NOT NULL,
	`last_used_at` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_passkeys_credential_id_unique` ON `user_passkeys` (`credential_id`);--> statement-breakpoint
CREATE INDEX `user_passkeys_user_idx` ON `user_passkeys` (`user_id`);--> statement-breakpoint
CREATE TABLE `user_settings` (
	`user_id` integer PRIMARY KEY NOT NULL,
	`data` text DEFAULT '{}' NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`username` text(32) COLLATE NOCASE NOT NULL,
	`needs_username` integer DEFAULT false NOT NULL,
	`email` text(255) COLLATE NOCASE,
	`password` text(255),
	`ip` text(45),
	`role` text DEFAULT 'user' NOT NULL,
	`email_verified` integer DEFAULT false NOT NULL,
	`is_premium` integer DEFAULT false NOT NULL,
	`is_image_host` integer DEFAULT false NOT NULL,
	`is_verified` integer DEFAULT false NOT NULL,
	`is_donator` integer DEFAULT false NOT NULL,
	`badge_tokens` integer DEFAULT 0 NOT NULL,
	`alias_tokens` integer DEFAULT 0 NOT NULL,
	`domain_tokens` integer DEFAULT 0 NOT NULL,
	`profile_domain_id` integer,
	`image_domain_id` integer,
	`discord_id` text(32),
	`discord_username` text(32),
	`views` integer DEFAULT 0 NOT NULL,
	`likes_count` integer DEFAULT 0 NOT NULL,
	`dislikes_count` integer DEFAULT 0 NOT NULL,
	`username_login_enabled` integer DEFAULT false NOT NULL,
	`password_changed_at` integer,
	`two_factor_secret` text(255),
	`two_factor_enabled_at` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_unique` ON `users` (`username`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_discord_id_unique` ON `users` (`discord_id`);--> statement-breakpoint
CREATE INDEX `unverified_cleanup_idx` ON `users` (`email_verified`,`created_at`);--> statement-breakpoint
CREATE INDEX `unverified_ip_idx` ON `users` (`ip`,`email_verified`,`created_at`);--> statement-breakpoint
CREATE TABLE `verification_tokens` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text(255) NOT NULL,
	`token` text(64) NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `verification_tokens_token_unique` ON `verification_tokens` (`token`);--> statement-breakpoint
CREATE INDEX `verification_tokens_email_idx` ON `verification_tokens` (`email`);