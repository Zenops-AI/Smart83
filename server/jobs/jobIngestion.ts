import { ingestJobs } from "../services/jobScraper";

/**
 * Scheduled job ingestion task
 * Runs daily to scrape job portals and update database
 */

export async function runJobIngestion() {
  try {
    console.log("[Job Ingestion] Starting job ingestion task...");
    const startTime = Date.now();

    const result = await ingestJobs();

    const duration = Date.now() - startTime;

    console.log(`[Job Ingestion] Completed in ${duration}ms`);
    console.log(`[Job Ingestion] Results: Scraped=${result.scraped}, Deduplicated=${result.deduplicated}, Stored=${result.stored}`);

    return {
      success: true,
      duration,
      ...result,
    };
  } catch (error) {
    console.error("[Job Ingestion] Error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * Scheduled task handler for Manus platform
 * Called by scheduled task runner
 */
export async function handleScheduledJobIngestion() {
  return runJobIngestion();
}
