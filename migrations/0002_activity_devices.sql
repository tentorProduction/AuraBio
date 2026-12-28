CREATE TABLE `activity_devices` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`token_hash` text(64) NOT NULL,
	`source` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `activity_devices_token_hash_unique` ON `activity_devices` (`token_hash`);--> statement-breakpoint
CREATE INDEX `activity_devices_user_idx` ON `activity_devices` (`user_id`);