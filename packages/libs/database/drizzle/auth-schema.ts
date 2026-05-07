import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

/**
 * Users table for standalone authentication
 * Stores user credentials and profile information
 */
export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').unique().notNull(),
  passwordHash: text('password_hash').notNull(),
  firstName: text('first_name'),
  lastName: text('last_name'),
  phone: text('phone'),
  isVerified: integer('is_verified').default(0), // 0 = false, 1 = true
  createdAt: integer('created_at').default(sql`(cast(unixepoch('now') * 1000 as integer))`),
  updatedAt: integer('updated_at').default(sql`(cast(unixepoch('now') * 1000 as integer))`),
});

/**
 * Sessions table for managing user sessions
 * Stores JWT tokens and session metadata
 */
export const sessions = sqliteTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  token: text('token').notNull(),
  expiresAt: integer('expires_at').notNull(),
  createdAt: integer('created_at').default(sql`(cast(unixepoch('now') * 1000 as integer))`),
});

/**
 * Password reset tokens for account recovery
 */
export const passwordResetTokens = sqliteTable('password_reset_tokens', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  token: text('token').unique().notNull(),
  expiresAt: integer('expires_at').notNull(),
  createdAt: integer('created_at').default(sql`(cast(unixepoch('now') * 1000 as integer))`),
});

/**
 * Email verification tokens
 */
export const emailVerificationTokens = sqliteTable('email_verification_tokens', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull(),
  email: text('email').notNull(),
  token: text('token').unique().notNull(),
  expiresAt: integer('expires_at').notNull(),
  createdAt: integer('created_at').default(sql`(cast(unixepoch('now') * 1000 as integer))`),
});

// Types for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Session = typeof sessions.$inferSelect;
export type NewSession = typeof sessions.$inferInsert;
