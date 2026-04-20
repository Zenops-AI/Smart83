/**
 * Jobs Router - tRPC procedures for job discovery and management
 */

import { router, publicProcedure, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { getDb } from '../db';
import { jobs, applications } from '../../drizzle/schema';
import { eq, and, or, like, desc, asc, gt, lt } from 'drizzle-orm';

export const jobsRouter = router({
  /**
   * Get all jobs with optional filtering
   */
  getAll: publicProcedure
    .input(
      z.object({
        location: z.string().optional(),
        isGovernment: z.boolean().optional(),
        requiresZ83: z.boolean().optional(),
        isRemote: z.boolean().optional(),
        salaryMin: z.number().optional(),
        salaryMax: z.number().optional(),
        search: z.string().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      const filters = [];

      if (input.location) {
        filters.push(like(jobs.location, `%${input.location}%`));
      }

      if (input.isGovernment !== undefined) {
        filters.push(eq(jobs.isGovernment, input.isGovernment));
      }

      if (input.requiresZ83 !== undefined) {
        filters.push(eq(jobs.requiresZ83, input.requiresZ83));
      }

      if (input.isRemote !== undefined) {
        filters.push(eq(jobs.isRemote, input.isRemote));
      }

      if (input.salaryMin !== undefined) {
        filters.push(gt(jobs.salaryMax, input.salaryMin));
      }

      if (input.salaryMax !== undefined) {
        filters.push(lt(jobs.salaryMin, input.salaryMax));
      }

      if (input.search) {
        filters.push(
          or(
            like(jobs.title, `%${input.search}%`),
            like(jobs.company, `%${input.search}%`),
            like(jobs.description, `%${input.search}%`)
          ) as any
        );
      }

      const whereClause = filters.length > 0 ? and(...(filters as any)) : undefined;

      const result = await db
        .select()
        .from(jobs)
        .where(whereClause)
        .orderBy(desc(jobs.postedAt))
        .limit(input.limit)
        .offset(input.offset);

      return result;
    }),

  /**
   * Get a specific job by ID
   */
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      const result = await db
        .select()
        .from(jobs)
        .where(eq(jobs.id, input.id))
        .limit(1);

      return result[0] || null;
    }),

  /**
   * Search jobs by keyword
   */
  search: publicProcedure
    .input(
      z.object({
        query: z.string().min(2),
        limit: z.number().default(10),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      const result = await db
        .select()
        .from(jobs)
        .where(
          or(
            like(jobs.title, `%${input.query}%`),
            like(jobs.company, `%${input.query}%`),
            like(jobs.description, `%${input.query}%`)
          )
        )
        .orderBy(desc(jobs.postedAt))
        .limit(input.limit);

      return result;
    }),

  /**
   * Get trending jobs (most viewed, recently posted)
   */
  getTrending: publicProcedure
    .input(z.object({ limit: z.number().default(10) }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      const result = await db
        .select()
        .from(jobs)
        .orderBy(desc(jobs.postedAt))
        .limit(input.limit);

      return result;
    }),

  /**
   * Get government jobs
   */
  getGovernmentJobs: publicProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      const result = await db
        .select()
        .from(jobs)
        .where(eq(jobs.isGovernment, true))
        .orderBy(desc(jobs.postedAt))
        .limit(input.limit)
        .offset(input.offset);

      return result;
    }),

  /**
   * Get Z83 required jobs
   */
  getZ83Jobs: publicProcedure
    .input(
      z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      const result = await db
        .select()
        .from(jobs)
        .where(eq(jobs.requiresZ83, true))
        .orderBy(desc(jobs.postedAt))
        .limit(input.limit)
        .offset(input.offset);

      return result;
    }),

  /**
   * Apply to a job (create application)
   */
  createApplication: protectedProcedure
    .input(
      z.object({
        jobId: z.number(),
        formData: z.record(z.string(), z.any()).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      // Check if already applied
      const existing = await db
        .select()
        .from(applications)
        .where(
          and(
            eq(applications.userId, ctx.user.id),
            eq(applications.jobId, input.jobId)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        throw new Error('Already applied to this job');
      }

      await db.insert(applications).values({
        userId: ctx.user.id,
        jobId: input.jobId,
        status: 'submitted' as const,
        formData: input.formData ? JSON.stringify(input.formData) : null,
        appliedAt: new Date(),
        submittedAt: new Date(),
      });

      return { success: true };
    }),

  /**
   * Get user's applications
   */
  getMyApplications: protectedProcedure
    .input(
      z.object({
        status: z.enum(['draft', 'submitted', 'reviewed', 'rejected', 'accepted']).optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      })
    )
    .query(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      const filters: any[] = [eq(applications.userId, ctx.user.id)];

      if (input.status) {
        filters.push(eq(applications.status, input.status as any));
      }

      const result = await db
        .select({
          application: applications,
          job: jobs,
        })
        .from(applications)
        .leftJoin(jobs, eq(applications.jobId, jobs.id))
        .where(and(...filters))
        .orderBy(desc(applications.appliedAt))
        .limit(input.limit)
        .offset(input.offset);

      return result;
    }),

  /**
   * Get job statistics
   */
  getStats: publicProcedure.query(async () => {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const totalJobs = await db
      .select({ count: jobs.id })
      .from(jobs);

    const governmentJobs = await db
      .select({ count: jobs.id })
      .from(jobs)
      .where(eq(jobs.isGovernment, true));

    const z83Jobs = await db
      .select({ count: jobs.id })
      .from(jobs)
      .where(eq(jobs.requiresZ83, true));

    const remoteJobs = await db
      .select({ count: jobs.id })
      .from(jobs)
      .where(eq(jobs.isRemote, true));

    return {
      totalJobs: totalJobs[0]?.count || 0,
      governmentJobs: governmentJobs[0]?.count || 0,
      z83Jobs: z83Jobs[0]?.count || 0,
      remoteJobs: remoteJobs[0]?.count || 0,
    };
  }),
});
