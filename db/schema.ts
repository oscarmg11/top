import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
export const movieFives = sqliteTable('movie_fives', {
  userId: text('user_id').primaryKey(),
  moviesJson: text('movies_json').notNull().default('[]'),
  reviewTitle: text('review_title').notNull().default(''),
  reviewMarkdown: text('review_markdown').notNull().default(''),
  updatedAt: integer('updated_at').notNull(),
});
export const profiles = sqliteTable('profiles', {
  userId: text('user_id').primaryKey(),
  slug: text('slug').notNull().unique(),
  displayName: text('display_name').notNull(),
  bio: text('bio').notNull().default(''),
  featuredAppId: integer('featured_app_id').notNull().default(1086940),
  trailerUrl: text('trailer_url').notNull().default(''),
  gamesJson: text('games_json').notNull().default('[]'),
  reviewTitle: text('review_title').notNull().default('Mi reseña'),
  reviewMarkdown: text('review_markdown').notNull().default(''),
  updatedAt: integer('updated_at').notNull(),
});
