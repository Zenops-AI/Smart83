import { router, protectedProcedure } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { ingestJobs } from "../services/jobScraper";

// Admin-only procedure wrapper
const adminProcedure = protectedProcedure.use(async ({ ctx, next }: any) => {
  if (ctx.user?.role !== "admin") {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "Admin access required",
    });
  }
  return next({ ctx });
});

/**
 * Scraper management router
 * Admin-only endpoints for managing job scraping
 */

export const scraperRouter = router({
  /**
   * Manually trigger job ingestion
   * Admin only
   */
  ingestJobs: adminProcedure.mutation(async () => {
    try {
      const result = await ingestJobs();
      return {
        success: true,
        message: `Ingestion completed: ${result.scraped} scraped, ${result.deduplicated} deduplicated, ${result.stored} stored`,
        ...result,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }),

  /**
   * Get scraper status
   * Admin only
   */
  getStatus: adminProcedure.query(async () => {
    return {
      status: "ready",
      lastRun: null,
      nextRun: "Daily at 2:00 AM UTC",
      sources: ["DPSA", "PNet", "CareerJunction", "Indeed", "Careers24"],
    };
  }),
});
