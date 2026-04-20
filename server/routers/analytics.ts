/**
 * Analytics Router
 * tRPC endpoints for analytics queries and mutations
 */

import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  trackJobView,
  trackJobSwipe,
  trackJobApplication,
  trackJobBookmark,
  trackSearch,
  getUserAnalytics,
  updateUserAnalyticsSummary,
  getTrendingJobs,
  getUserRecentActivity,
} from "../services/analyticsService";

export const analyticsRouter = router({
  /**
   * Track job view event
   */
  trackView: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        jobTitle: z.string(),
        employer: z.string(),
        viewDuration: z.number().optional(),
        source: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await trackJobView({
        userId: String(ctx.user?.id || ""),
        jobId: input.jobId,
        jobTitle: input.jobTitle,
        employer: input.employer,
        viewDuration: input.viewDuration,
        source: input.source,
      });
      return { success: true };
    }),

  /**
   * Track job swipe event
   */
  trackSwipe: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        jobTitle: z.string(),
        employer: z.string(),
        action: z.enum(["dismiss", "apply"]),
        swipeDirection: z.string().optional(),
        swipeVelocity: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await trackJobSwipe({
        userId: String(ctx.user?.id || ""),
        jobId: input.jobId,
        jobTitle: input.jobTitle,
        employer: input.employer,
        action: input.action,
        swipeDirection: input.swipeDirection,
        swipeVelocity: input.swipeVelocity,
      });
      return { success: true };
    }),

  /**
   * Track job application event
   */
  trackApplication: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        jobTitle: z.string(),
        employer: z.string(),
        source: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await trackJobApplication({
        userId: String(ctx.user?.id || ""),
        jobId: input.jobId,
        jobTitle: input.jobTitle,
        employer: input.employer,
        source: input.source,
      });
      return { success: true };
    }),

  /**
   * Track job bookmark event
   */
  trackBookmark: protectedProcedure
    .input(
      z.object({
        jobId: z.string(),
        jobTitle: z.string(),
        employer: z.string(),
        isBookmarked: z.boolean(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await trackJobBookmark({
        userId: String(ctx.user?.id || ""),
        jobId: input.jobId,
        jobTitle: input.jobTitle,
        employer: input.employer,
        isBookmarked: input.isBookmarked,
      });
      return { success: true };
    }),

  /**
   * Track search event
   */
  trackSearch: protectedProcedure
    .input(
      z.object({
        searchQuery: z.string().optional(),
        location: z.string().optional(),
        salaryMin: z.number().optional(),
        salaryMax: z.number().optional(),
        employmentType: z.string().optional(),
        isRemote: z.boolean().optional(),
        resultsCount: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      await trackSearch({
        userId: String(ctx.user?.id || ""),
        searchQuery: input.searchQuery,
        location: input.location,
        salaryMin: input.salaryMin,
        salaryMax: input.salaryMax,
        employmentType: input.employmentType,
        isRemote: input.isRemote,
        resultsCount: input.resultsCount,
      });
      return { success: true };
    }),

  /**
   * Get user analytics summary
   */
  getUserAnalytics: protectedProcedure.query(async ({ ctx }) => {
    const analytics = await getUserAnalytics(String(ctx.user.id));
    return (
      analytics || {
        totalJobsViewed: 0,
        totalJobsSwiped: 0,
        totalJobsApplied: 0,
        totalJobsBookmarked: 0,
        swipeAcceptanceRate: 0,
        applicationSuccessRate: 0,
      }
    );
  }),

  /**
   * Update user analytics summary
   */
  updateAnalytics: protectedProcedure.mutation(async ({ ctx }) => {
    await updateUserAnalyticsSummary(String(ctx.user.id));
    return { success: true };
  }),

  /**
   * Get trending jobs
   */
  getTrendingJobs: publicProcedure
    .input(
      z.object({
        limit: z.number().default(10),
      })
    )
    .query(async ({ input }) => {
      return await getTrendingJobs(input.limit);
    }),

  /**
   * Get user's recent activity
   */
  getRecentActivity: protectedProcedure
    .input(
      z.object({
        limit: z.number().default(20),
      })
    )
    .query(async ({ ctx, input }) => {
      return await getUserRecentActivity(String(ctx.user.id), input.limit);
    }),
});
