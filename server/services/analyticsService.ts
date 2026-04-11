/**
 * Analytics Service
 * Tracks user interactions with jobs and generates insights
 */

import { getDb } from '../db';
import {
  jobViewEvents,
  jobSwipeEvents,
  jobApplicationEvents,
  jobBookmarkEvents,
  userSearchEvents,
  userAnalyticsSummary,
  jobPopularityMetrics,
} from '../../drizzle/analytics-schema';
import { eq, and, desc, sql } from 'drizzle-orm';

export interface JobViewEvent {
  userId: string;
  jobId: string;
  jobTitle: string;
  employer: string;
  viewDuration?: number;
  source?: string;
}

export interface JobSwipeEvent {
  userId: string;
  jobId: string;
  jobTitle: string;
  employer: string;
  action: 'dismiss' | 'apply';
  swipeDirection?: string;
  swipeVelocity?: number;
}

export interface JobApplicationEvent {
  userId: string;
  jobId: string;
  jobTitle: string;
  employer: string;
  source?: string;
}

export interface JobBookmarkEvent {
  userId: string;
  jobId: string;
  jobTitle: string;
  employer: string;
  isBookmarked: boolean;
}

export interface UserSearchEvent {
  userId: string;
  searchQuery?: string;
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  employmentType?: string;
  isRemote?: boolean;
  resultsCount?: number;
}

export interface UserAnalytics {
  totalJobsViewed: number;
  totalJobsSwiped: number;
  totalJobsApplied: number;
  totalJobsBookmarked: number;
  swipeAcceptanceRate: number;
  applicationSuccessRate: number;
  mostViewedJobTitle?: string;
  mostViewedEmployer?: string;
  preferredLocation?: string;
  preferredEmploymentType?: string;
  lastActivityAt?: Date;
}

/**
 * Track job view event
 */
export async function trackJobView(event: JobViewEvent): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return;
    }
    await db.insert(jobViewEvents).values({
      userId: event.userId,
      jobId: event.jobId,
      jobTitle: event.jobTitle,
      employer: event.employer,
      viewDuration: event.viewDuration || 0,
      source: event.source || 'job_discovery',
    });

    console.log('[Analytics] Tracked job view:', {
      userId: event.userId,
      jobId: event.jobId,
      jobTitle: event.jobTitle,
    });
  } catch (error) {
    console.error('[Analytics] Error tracking job view:', error);
  }
}

/**
 * Track job swipe event
 */
export async function trackJobSwipe(event: JobSwipeEvent): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return;
    }
    await db.insert(jobSwipeEvents).values({
      userId: event.userId,
      jobId: event.jobId,
      jobTitle: event.jobTitle,
      employer: event.employer,
      action: event.action,
      swipeDirection: event.swipeDirection,
      swipeVelocity: event.swipeVelocity ? String(event.swipeVelocity) : undefined,
    });

    console.log('[Analytics] Tracked job swipe:', {
      userId: event.userId,
      jobId: event.jobId,
      action: event.action,
    });
  } catch (error) {
    console.error('[Analytics] Error tracking job swipe:', error);
  }
}

/**
 * Track job application event
 */
export async function trackJobApplication(event: JobApplicationEvent): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return;
    }
    await db.insert(jobApplicationEvents).values({
      userId: event.userId,
      jobId: event.jobId,
      jobTitle: event.jobTitle,
      employer: event.employer,
      source: event.source,
    });

    console.log('[Analytics] Tracked job application:', {
      userId: event.userId,
      jobId: event.jobId,
      jobTitle: event.jobTitle,
    });
  } catch (error) {
    console.error('[Analytics] Error tracking job application:', error);
  }
}

/**
 * Track job bookmark event
 */
export async function trackJobBookmark(event: JobBookmarkEvent): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return;
    }
    await db.insert(jobBookmarkEvents).values({
      userId: event.userId,
      jobId: event.jobId,
      jobTitle: event.jobTitle,
      employer: event.employer,
      isBookmarked: event.isBookmarked,
      unbookmarkedAt: !event.isBookmarked ? new Date() : undefined,
    });

    console.log('[Analytics] Tracked job bookmark:', {
      userId: event.userId,
      jobId: event.jobId,
      isBookmarked: event.isBookmarked,
    });
  } catch (error) {
    console.error('[Analytics] Error tracking job bookmark:', error);
  }
}

/**
 * Track search event
 */
export async function trackSearch(event: UserSearchEvent): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return;
    }
    await db.insert(userSearchEvents).values({
      userId: event.userId,
      searchQuery: event.searchQuery,
      location: event.location,
      salaryMin: event.salaryMin,
      salaryMax: event.salaryMax,
      employmentType: event.employmentType,
      isRemote: event.isRemote,
      resultsCount: event.resultsCount,
    });

    console.log('[Analytics] Tracked search:', {
      userId: event.userId,
      searchQuery: event.searchQuery,
      resultsCount: event.resultsCount,
    });
  } catch (error) {
    console.error('[Analytics] Error tracking search:', error);
  }
}

/**
 * Get user analytics summary
 */
export async function getUserAnalytics(userId: string): Promise<UserAnalytics | null> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return null;
    }

    const summary = await db
      .select()
      .from(userAnalyticsSummary)
      .where(eq(userAnalyticsSummary.userId, userId))
      .limit(1);

    if (!summary || summary.length === 0) {
      return null;
    }

    const data = summary[0];
    return {
      totalJobsViewed: data.totalJobsViewed ?? 0,
      totalJobsSwiped: data.totalJobsSwiped ?? 0,
      totalJobsApplied: data.totalJobsApplied ?? 0,
      totalJobsBookmarked: data.totalJobsBookmarked ?? 0,
      swipeAcceptanceRate: Number(data.swipeAcceptanceRate),
      applicationSuccessRate: Number(data.applicationSuccessRate),
      mostViewedJobTitle: data.mostViewedJobTitle || undefined,
      mostViewedEmployer: data.mostViewedEmployer || undefined,
      preferredLocation: data.preferredLocation || undefined,
      preferredEmploymentType: data.preferredEmploymentType || undefined,
      lastActivityAt: data.lastActivityAt || undefined,
    };
  } catch (error) {
    console.error('[Analytics] Error getting user analytics:', error);
    return null;
  }
}

/**
 * Update user analytics summary (should be called periodically)
 */
export async function updateUserAnalyticsSummary(userId: string): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return;
    }

    // Get counts
    const views = await db
      .select({ count: sql`COUNT(*)` })
      .from(jobViewEvents)
      .where(eq(jobViewEvents.userId, userId));

    const swipes = await db
      .select({ count: sql`COUNT(*)` })
      .from(jobSwipeEvents)
      .where(eq(jobSwipeEvents.userId, userId));

    const applications = await db
      .select({ count: sql`COUNT(*)` })
      .from(jobApplicationEvents)
      .where(eq(jobApplicationEvents.userId, userId));

    const bookmarks = await db
      .select({ count: sql`COUNT(*)` })
      .from(jobBookmarkEvents)
      .where(and(eq(jobBookmarkEvents.userId, userId), eq(jobBookmarkEvents.isBookmarked, true)));

    const totalViewed = Number(views[0]?.count) || 0;
    const totalSwiped = Number(swipes[0]?.count) || 0;
    const totalApplied = Number(applications[0]?.count) || 0;
    const totalBookmarked = Number(bookmarks[0]?.count) || 0;

    const swipeAcceptanceRate = totalSwiped > 0 ? (totalApplied / totalSwiped) * 100 : 0;

    // Get most viewed job
    const mostViewed = await db
      .select({
        jobTitle: jobViewEvents.jobTitle,
        employer: jobViewEvents.employer,
        count: sql`COUNT(*) as count`,
      })
      .from(jobViewEvents)
      .where(eq(jobViewEvents.userId, userId))
      .groupBy(jobViewEvents.jobId)
      .orderBy(desc(sql`count`))
      .limit(1);

    // Update or insert summary
    const existing = await db
      .select()
      .from(userAnalyticsSummary)
      .where(eq(userAnalyticsSummary.userId, userId));

    if (existing.length > 0) {
      await db
        .update(userAnalyticsSummary)
        .set({
          totalJobsViewed: totalViewed,
          totalJobsSwiped: totalSwiped,
          totalJobsApplied: totalApplied,
          totalJobsBookmarked: totalBookmarked,
          swipeAcceptanceRate: String(swipeAcceptanceRate),
          mostViewedJobTitle: mostViewed[0]?.jobTitle,
          mostViewedEmployer: mostViewed[0]?.employer,
          lastActivityAt: new Date(),
        })
        .where(eq(userAnalyticsSummary.userId, userId));
    } else {
      await db.insert(userAnalyticsSummary).values({
        userId,
        totalJobsViewed: totalViewed,
        totalJobsSwiped: totalSwiped,
        totalJobsApplied: totalApplied,
        totalJobsBookmarked: totalBookmarked,
        swipeAcceptanceRate: String(swipeAcceptanceRate),
        mostViewedJobTitle: mostViewed[0]?.jobTitle,
        mostViewedEmployer: mostViewed[0]?.employer,
        lastActivityAt: new Date(),
      });
    }

    console.log('[Analytics] Updated user analytics summary:', {
      userId,
      totalViewed,
      totalSwiped,
      totalApplied,
      swipeAcceptanceRate: swipeAcceptanceRate.toFixed(2) + '%',
    });
  } catch (error) {
    console.error('[Analytics] Error updating user analytics summary:', error);
  }
}

/**
 * Get trending jobs
 */
export async function getTrendingJobs(limit: number = 10): Promise<any[]> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return [];
    }

    const trending = await db
      .select()
      .from(jobPopularityMetrics)
      .orderBy(desc(jobPopularityMetrics.trendingScore))
      .limit(limit);

    return trending;
  } catch (error) {
    console.error('[Analytics] Error getting trending jobs:', error);
    return [];
  }
}

/**
 * Get user's recent activity
 */
export async function getUserRecentActivity(userId: string, limit: number = 20): Promise<any[]> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn('[Analytics] Database not available');
      return [];
    }

    const views = await db
      .select({
        type: sql`'view'`,
        jobId: jobViewEvents.jobId,
        jobTitle: jobViewEvents.jobTitle,
        employer: jobViewEvents.employer,
        timestamp: jobViewEvents.viewedAt,
      })
      .from(jobViewEvents)
      .where(eq(jobViewEvents.userId, userId))
      .limit(limit);

    const swipes = await db
      .select({
        type: sql`'swipe'`,
        jobId: jobSwipeEvents.jobId,
        jobTitle: jobSwipeEvents.jobTitle,
        employer: jobSwipeEvents.employer,
        timestamp: jobSwipeEvents.swipedAt,
      })
      .from(jobSwipeEvents)
      .where(eq(jobSwipeEvents.userId, userId))
      .limit(limit);

    const applications = await db
      .select({
        type: sql`'application'`,
        jobId: jobApplicationEvents.jobId,
        jobTitle: jobApplicationEvents.jobTitle,
        employer: jobApplicationEvents.employer,
        timestamp: jobApplicationEvents.appliedAt,
      })
      .from(jobApplicationEvents)
      .where(eq(jobApplicationEvents.userId, userId))
      .limit(limit);

    // Combine and sort by timestamp
    const combined = [...views, ...swipes, ...applications].sort((a, b) => {
      const timeA = new Date(a.timestamp ?? 0).getTime();
      const timeB = new Date(b.timestamp ?? 0).getTime();
      return timeB - timeA;
    });

    return combined.slice(0, limit);
  } catch (error) {
    console.error('[Analytics] Error getting user recent activity:', error);
    return [];
  }
}
