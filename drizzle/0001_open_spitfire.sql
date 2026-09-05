CREATE TABLE `movie_fives` (
	`user_id` text PRIMARY KEY NOT NULL,
	`movies_json` text DEFAULT '[]' NOT NULL,
	`review_title` text DEFAULT '' NOT NULL,
	`review_markdown` text DEFAULT '' NOT NULL,
	`updated_at` integer NOT NULL
);
