import { z } from "zod";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { getDb } from "./db";
import { jobs, bookmarks, applications } from "../drizzle/schema";
import { eq, and, desc } from "drizzle-orm";

export const jobsRouter = router({
  // Fetch all jobs with optional filtering
  list: publicProcedure
    .input(
      z.object({
        isGovernment: z.boolean().optional(),
        requiresZ83: z.boolean().optional(),
        location: z.string().optional(),
        limit: z.number().min(1).max(100).default(50),
      })
    )
    .query(async ({ input }) => {
      const db = getDb();
      if (!db) return [];

      // Basic query
      let query = db.select().from(jobs);
      
      // In a real implementation, we'd use .where() with conditions
      // For now, we'll return the latest jobs
      return await db.select().from(jobs).orderBy(desc(jobs.postedAt)).limit(input.limit);
    }),

  // Get a single job by ID
  getById: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      if (!db) return null;
      const result = await db.select().from(jobs).where(eq(jobs.id, input.id)).limit(1);
      return result[0] || null;
    }),

  // Bookmark a job
  bookmark: protectedProcedure
    .input(z.object({ jobId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      if (!db || !ctx.user) return { success: false };

      await db.insert(bookmarks).values({
        userId: ctx.user.id,
        jobId: input.jobId,
      });

      return { success: true };
    }),

  // Apply for a job
  apply: protectedProcedure
    .input(z.object({ jobId: z.number(), notes: z.string().optional() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      if (!db || !ctx.user) return { success: false };

      await db.insert(applications).values({
        userId: ctx.user.id,
        jobId: input.jobId,
        status: "submitted",
        notes: input.notes,
      });

      return { success: true };
    }),
});
