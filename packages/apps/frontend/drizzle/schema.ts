import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";
import { relations } from "drizzle-orm";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
  // Profile data stored as JSON for flexibility, matching Z83Profile interface
  profile: json("profile"),
});

/**
 * Jobs table for storing scraped and manual job listings.
 */
export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  externalId: varchar("externalId", { length: 255 }).unique(), // ID from source scraper
  title: varchar("title", { length: 255 }).notNull(),
  employer: varchar("employer", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }),
  salary: varchar("salary", { length: 255 }),
  description: text("description"),
  url: text("url"),
  source: varchar("source", { length: 64 }), // e.g., 'gov.za', 'indeed'
  isGovernment: boolean("isGovernment").default(false).notNull(),
  requiresZ83: boolean("requiresZ83").default(false).notNull(),
  isVerified: boolean("isVerified").default(false).notNull(),
  qualifications: json("qualifications"), // Array of strings
  postedAt: timestamp("postedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

/**
 * Applications table tracking user job applications.
 */
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  jobId: int("jobId").notNull(),
  status: mysqlEnum("status", [
    "submitted",
    "received",
    "under_review",
    "shortlisted",
    "interviewed",
    "offered",
    "rejected",
    "withdrawn"
  ]).default("submitted").notNull(),
  appliedAt: timestamp("appliedAt").defaultNow().notNull(),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow().notNull(),
  notes: text("notes"),
});

/**
 * Documents table for user-uploaded files (CVs, IDs, etc.)
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 100 }).notNull(), // e.g., 'CV', 'ID', 'Qualification'
  fileUrl: text("fileUrl").notNull(),
  fileSize: int("fileSize"),
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
  expiryDate: timestamp("expiryDate"),
});

/**
 * Bookmarks table for saved jobs.
 */
export const bookmarks = mysqlTable("bookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  jobId: int("jobId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  applications: many(applications),
  documents: many(documents),
  bookmarks: many(bookmarks),
}));

export const jobsRelations = relations(jobs, ({ many }) => ({
  applications: many(applications),
  bookmarks: many(bookmarks),
}));

export const applicationsRelations = relations(applications, ({ one }) => ({
  user: one(users, { fields: [applications.userId], references: [users.id] }),
  job: one(jobs, { fields: [applications.jobId], references: [jobs.id] }),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  user: one(users, { fields: [documents.userId], references: [users.id] }),
}));

export const bookmarksRelations = relations(bookmarks, ({ one }) => ({
  user: one(users, { fields: [bookmarks.userId], references: [users.id] }),
  job: one(jobs, { fields: [bookmarks.jobId], references: [jobs.id] }),
}));

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Job = typeof jobs.$inferSelect;
export type InsertJob = typeof jobs.$inferInsert;
export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;
export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;
export type Bookmark = typeof bookmarks.$inferSelect;
export type InsertBookmark = typeof bookmarks.$inferInsert;
