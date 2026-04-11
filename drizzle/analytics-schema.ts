/**
 * Analytics Schema for Job Discovery Tracking
 * Tracks user interactions: views, swipes, applications, bookmarks
 */

import { mysqlTable, varchar, int, timestamp, json, decimal, boolean, index } from 'drizzle-orm/mysql-core';
import { relations } from 'drizzle-orm';

/**
 * Job View Events - Track when users view job cards
 */
export const jobViewEvents = mysqlTable(
  'job_view_events',
  {
    id: int('id').primaryKey().autoincrement(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    jobId: varchar('job_id', { length: 255 }).notNull(),
    jobTitle: varchar('job_title', { length: 255 }).notNull(),
    employer: varchar('employer', { length: 255 }).notNull(),
    viewedAt: timestamp('viewed_at').defaultNow(),
    viewDuration: int('view_duration').default(0), // seconds
    source: varchar('source', { length: 50 }).default('job_discovery'), // job_discovery, search, recommendation
  },
  (table) => ({
    userIdIdx: index('user_id_idx').on(table.userId),
    jobIdIdx: index('job_id_idx').on(table.jobId),
    viewedAtIdx: index('viewed_at_idx').on(table.viewedAt),
  })
);

/**
 * Job Swipe Events - Track user swipe actions (dismiss/apply)
 */
export const jobSwipeEvents = mysqlTable(
  'job_swipe_events',
  {
    id: int('id').primaryKey().autoincrement(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    jobId: varchar('job_id', { length: 255 }).notNull(),
    jobTitle: varchar('job_title', { length: 255 }).notNull(),
    employer: varchar('employer', { length: 255 }).notNull(),
    action: varchar('action', { length: 20 }).notNull(), // 'dismiss' or 'apply'
    swipedAt: timestamp('swiped_at').defaultNow(),
    swipeDirection: varchar('swipe_direction', { length: 10 }), // 'left', 'right', 'up', 'down'
    swipeVelocity: decimal('swipe_velocity', { precision: 5, scale: 2 }), // pixels per second
  },
  (table) => ({
    userIdIdx: index('user_id_idx').on(table.userId),
    jobIdIdx: index('job_id_idx').on(table.jobId),
    actionIdx: index('action_idx').on(table.action),
    swipedAtIdx: index('swiped_at_idx').on(table.swipedAt),
  })
);

/**
 * Job Application Events - Track when users apply to jobs
 */
export const jobApplicationEvents = mysqlTable(
  'job_application_events',
  {
    id: int('id').primaryKey().autoincrement(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    jobId: varchar('job_id', { length: 255 }).notNull(),
    jobTitle: varchar('job_title', { length: 255 }).notNull(),
    employer: varchar('employer', { length: 255 }).notNull(),
    appliedAt: timestamp('applied_at').defaultNow(),
    applicationStatus: varchar('application_status', { length: 50 }).default('submitted'), // submitted, viewed, shortlisted, rejected
    statusUpdatedAt: timestamp('status_updated_at').defaultNow(),
    source: varchar('source', { length: 50 }), // direct_apply, external_link, etc
  },
  (table) => ({
    userIdIdx: index('user_id_idx').on(table.userId),
    jobIdIdx: index('job_id_idx').on(table.jobId),
    appliedAtIdx: index('applied_at_idx').on(table.appliedAt),
    statusIdx: index('status_idx').on(table.applicationStatus),
  })
);

/**
 * Job Bookmark Events - Track when users bookmark/save jobs
 */
export const jobBookmarkEvents = mysqlTable(
  'job_bookmark_events',
  {
    id: int('id').primaryKey().autoincrement(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    jobId: varchar('job_id', { length: 255 }).notNull(),
    jobTitle: varchar('job_title', { length: 255 }).notNull(),
    employer: varchar('employer', { length: 255 }).notNull(),
    bookmarkedAt: timestamp('bookmarked_at').defaultNow(),
    isBookmarked: boolean('is_bookmarked').default(true),
    unbookmarkedAt: timestamp('unbookmarked_at'),
  },
  (table) => ({
    userIdIdx: index('user_id_idx').on(table.userId),
    jobIdIdx: index('job_id_idx').on(table.jobId),
    bookmarkedAtIdx: index('bookmarked_at_idx').on(table.bookmarkedAt),
  })
);

/**
 * User Search Events - Track search queries and filters used
 */
export const userSearchEvents = mysqlTable(
  'user_search_events',
  {
    id: int('id').primaryKey().autoincrement(),
    userId: varchar('user_id', { length: 255 }).notNull(),
    searchQuery: varchar('search_query', { length: 255 }),
    location: varchar('location', { length: 255 }),
    salaryMin: int('salary_min'),
    salaryMax: int('salary_max'),
    employmentType: varchar('employment_type', { length: 50 }),
    isRemote: boolean('is_remote'),
    resultsCount: int('results_count'),
    searchedAt: timestamp('searched_at').defaultNow(),
  },
  (table) => ({
    userIdIdx: index('user_id_idx').on(table.userId),
    searchedAtIdx: index('searched_at_idx').on(table.searchedAt),
  })
);

/**
 * User Analytics Summary - Aggregated stats per user
 */
export const userAnalyticsSummary = mysqlTable(
  'user_analytics_summary',
  {
    id: int('id').primaryKey().autoincrement(),
    userId: varchar('user_id', { length: 255 }).notNull().unique(),
    totalJobsViewed: int('total_jobs_viewed').default(0),
    totalJobsSwiped: int('total_jobs_swiped').default(0),
    totalJobsApplied: int('total_jobs_applied').default(0),
    totalJobsBookmarked: int('total_jobs_bookmarked').default(0),
    swipeAcceptanceRate: decimal('swipe_acceptance_rate', { precision: 5, scale: 2 }).default('0.00'), // percentage
    applicationSuccessRate: decimal('application_success_rate', { precision: 5, scale: 2 }).default('0.00'), // percentage
    mostViewedJobTitle: varchar('most_viewed_job_title', { length: 255 }),
    mostViewedEmployer: varchar('most_viewed_employer', { length: 255 }),
    preferredLocation: varchar('preferred_location', { length: 255 }),
    preferredEmploymentType: varchar('preferred_employment_type', { length: 50 }),
    lastActivityAt: timestamp('last_activity_at'),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    userIdIdx: index('user_id_idx').on(table.userId),
  })
);

/**
 * Job Popularity Metrics - Track trending jobs
 */
export const jobPopularityMetrics = mysqlTable(
  'job_popularity_metrics',
  {
    id: int('id').primaryKey().autoincrement(),
    jobId: varchar('job_id', { length: 255 }).notNull(),
    jobTitle: varchar('job_title', { length: 255 }).notNull(),
    employer: varchar('employer', { length: 255 }).notNull(),
    viewCount: int('view_count').default(0),
    swipeCount: int('swipe_count').default(0),
    applicationCount: int('application_count').default(0),
    bookmarkCount: int('bookmark_count').default(0),
    swipeAcceptanceRate: decimal('swipe_acceptance_rate', { precision: 5, scale: 2 }).default('0.00'),
    applicationRate: decimal('application_rate', { precision: 5, scale: 2 }).default('0.00'),
    trendingScore: decimal('trending_score', { precision: 8, scale: 2 }).default('0.00'),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => ({
    jobIdIdx: index('job_id_idx').on(table.jobId),
    trendingScoreIdx: index('trending_score_idx').on(table.trendingScore),
  })
);

// Relations
export const jobViewEventsRelations = relations(jobViewEvents, ({ many }) => ({
  swipes: many(jobSwipeEvents),
  applications: many(jobApplicationEvents),
  bookmarks: many(jobBookmarkEvents),
}));

export const jobSwipeEventsRelations = relations(jobSwipeEvents, ({ one }) => ({
  view: one(jobViewEvents, {
    fields: [jobSwipeEvents.jobId],
    references: [jobViewEvents.jobId],
  }),
}));

export const jobApplicationEventsRelations = relations(jobApplicationEvents, ({ one }) => ({
  view: one(jobViewEvents, {
    fields: [jobApplicationEvents.jobId],
    references: [jobViewEvents.jobId],
  }),
}));
