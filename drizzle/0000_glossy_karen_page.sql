CREATE TABLE `profiles` (
	`user_id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`display_name` text NOT NULL,
	`bio` text DEFAULT '' NOT NULL,
	`featured_app_id` integer DEFAULT 1086940 NOT NULL,
	`trailer_url` text DEFAULT '' NOT NULL,
	`games_json` text DEFAULT '[]' NOT NULL,
	`review_title` text DEFAULT 'Mi reseña' NOT NULL,
	`review_markdown` text DEFAULT '' NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `profiles_slug_unique` ON `profiles` (`slug`);