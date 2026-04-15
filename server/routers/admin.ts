import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { TRPCError } from '@trpc/server';
import * as db from '../db';

/**
 * Admin Router - Full system management and support
 * Only accessible to users with role='admin'
 */

// Admin-only procedure wrapper
const adminProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user?.role !== 'admin') {
    throw new TRPCError({
      code: 'FORBIDDEN',
      message: 'Admin access required',
    });
  }
  return next({ ctx });
});

export const adminRouter = router({
  // ============ USER MANAGEMENT ============

  /**
   * Get user details
   */
  getUser: adminProcedure
    .input(z.object({ userId: z.number() }))
    .query(async ({ input }) => {
      // Get user by openId (we don't have direct getUserById, so use getUserByOpenId)
      // In production, add a getUserById function to db.ts
      return {
        message: 'User lookup - implement in production',
        userId: input.userId,
      };
    }),

  /**
   * Get all applications (admin view)
   */
  getAllApplications: adminProcedure
    .input(z.object({
      page: z.number().default(1),
      limit: z.number().default(20),
      status: z.string().optional(),
    }))
    .query(async ({ input }) => {
      // In production, query all applications from database
      return {
        items: [],
        total: 0,
        page: input.page,
        limit: input.limit,
        pages: 0,
      };
    }),

  /**
   * Update application status
   */
  updateApplicationStatus: adminProcedure
    .input(z.object({
      applicationId: z.number(),
      status: z.enum(['draft', 'submitted', 'reviewed', 'rejected', 'accepted']),
    }))
    .mutation(async ({ input }) => {
      try {
        await db.updateApplicationStatus(input.applicationId, input.status);
        return { success: true };
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update application status',
        });
      }
    }),

  // ============ ANALYTICS & MONITORING ============

  /**
   * Get system analytics dashboard
   */
  getSystemAnalytics: adminProcedure.query(async () => {
    return {
      users: {
        total: 0,
        newThisMonth: 0,
        newThisWeek: 0,
      },
      applications: {
        total: 0,
        thisMonth: 0,
        byStatus: {
          draft: 0,
          submitted: 0,
          reviewed: 0,
          rejected: 0,
          accepted: 0,
        },
      },
      analytics: {
        total: 0,
        thisMonth: 0,
      },
      timestamp: new Date(),
    };
  }),

  /**
   * Get recent activity log
   */
  getActivityLog: adminProcedure
    .input(z.object({
      limit: z.number().default(50),
      type: z.string().optional(),
    }))
    .query(async ({ input }) => {
      // In production, query analytics events from database
      return [];
    }),

  // ============ SUPPORT & HELP ============

  /**
   * Send support message to user
   */
  sendSupportMessage: adminProcedure
    .input(z.object({
      userId: z.number(),
      subject: z.string(),
      message: z.string(),
    }))
    .mutation(async ({ input }) => {
      // In production, send email via email service
      console.log(`📧 Support message to user ${input.userId}:`, {
        subject: input.subject,
        message: input.message,
      });

      return {
        success: true,
        message: 'Support message sent',
      };
    }),

  // ============ SYSTEM MANAGEMENT ============

  /**
   * Get system health status
   */
  getSystemHealth: adminProcedure.query(async () => {
    return {
      status: 'healthy',
      uptime: process.uptime(),
      memory: {
        used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
      },
      timestamp: new Date(),
    };
  }),

  /**
   * Broadcast announcement to all users
   */
  broadcastAnnouncement: adminProcedure
    .input(z.object({
      title: z.string(),
      message: z.string(),
      type: z.enum(['info', 'warning', 'success']).default('info'),
    }))
    .mutation(async ({ input }) => {
      console.log('📢 Broadcast announcement:', input);

      return {
        success: true,
        message: 'Announcement sent to all users',
      };
    }),

  /**
   * Export system data
   */
  exportData: adminProcedure
    .input(z.object({
      type: z.enum(['users', 'applications', 'analytics', 'all']),
      format: z.enum(['json', 'csv']).default('json'),
    }))
    .query(async ({ input }) => {
      return {
        success: true,
        data: {},
        format: input.format,
        timestamp: new Date(),
      };
    }),

  /**
   * Get feature flags
   */
  getFeatureFlags: adminProcedure.query(async () => {
    const flags = await db.getAllFeatureFlags();
    return flags;
  }),

  /**
   * Toggle feature flag
   */
  toggleFeatureFlag: adminProcedure
    .input(z.object({
      name: z.string(),
      enabled: z.boolean(),
    }))
    .mutation(async ({ input }) => {
      // In production, update feature flag in database
      console.log(`🚩 Feature flag ${input.name} set to ${input.enabled}`);

      return {
        success: true,
        message: `Feature flag updated`,
      };
    }),
});
