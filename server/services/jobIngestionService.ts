import { getDb } from '../db';
import { jobs } from '../../drizzle/schema';
import { eq } from 'drizzle-orm';

export interface IncomingJobPayload {
  title: string;
  company: string;
  description: string;
  location: string;
  salary?: string;
  salaryMin?: number;
  salaryMax?: number;
  employmentType?: string;
  isRemote?: boolean;
  isGovernment?: boolean;
  requiresZ83?: boolean;
  externalId: string; // Unique identifier from external source
  externalUrl?: string;
  source?: string; // e.g., 'pnet', 'careerjunction', 'apify'
}

/**
 * Job Ingestion Service - Handles incoming jobs from webhooks
 */
export class JobIngestionService {
  /**
   * Validate incoming job payload
   */
  static validatePayload(payload: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!payload.title || typeof payload.title !== 'string') {
      errors.push('Title is required and must be a string');
    }

    if (!payload.company || typeof payload.company !== 'string') {
      errors.push('Company is required and must be a string');
    }

    if (!payload.description || typeof payload.description !== 'string') {
      errors.push('Description is required and must be a string');
    }

    if (!payload.location || typeof payload.location !== 'string') {
      errors.push('Location is required and must be a string');
    }

    if (!payload.externalId || typeof payload.externalId !== 'string') {
      errors.push('External ID is required and must be a string');
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Check if job already exists by external ID
   */
  static async jobExists(externalId: string): Promise<boolean> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const existing = await db
      .select()
      .from(jobs)
      .where(eq(jobs.externalId, externalId))
      .limit(1);

    return existing.length > 0;
  }

  /**
   * Ingest a single job from webhook
   */
  static async ingestJob(payload: IncomingJobPayload): Promise<{ success: boolean; jobId?: number; message: string }> {
    try {
      // Validate payload
      const validation = this.validatePayload(payload);
      if (!validation.valid) {
        return {
          success: false,
          message: `Validation failed: ${validation.errors.join(', ')}`,
        };
      }

      // Check for duplicates
      const exists = await this.jobExists(payload.externalId);
      if (exists) {
        return {
          success: false,
          message: `Job with external ID ${payload.externalId} already exists`,
        };
      }

      const db = await getDb();
      if (!db) throw new Error('Database connection failed');

      // Parse salary if provided as string
      let salaryMin = payload.salaryMin;
      let salaryMax = payload.salaryMax;

      if (payload.salary && typeof payload.salary === 'string') {
        const salaryMatch = payload.salary.match(/(\d+)\s*-\s*(\d+)/);
        if (salaryMatch) {
          salaryMin = parseInt(salaryMatch[1], 10);
          salaryMax = parseInt(salaryMatch[2], 10);
        }
      }

      // Insert job into database
      await db
        .insert(jobs)
        .values({
          title: payload.title,
          company: payload.company,
          description: payload.description,
          location: payload.location,
          salary: payload.salary || null,
          salaryMin: salaryMin || null,
          salaryMax: salaryMax || null,
          employmentType: payload.employmentType || 'Full-time',
          isRemote: payload.isRemote || false,
          isGovernment: payload.isGovernment || false,
          requiresZ83: payload.requiresZ83 || false,
          externalId: payload.externalId,
          externalUrl: payload.externalUrl || null,
          source: payload.source || 'webhook',
        });

      // Get the inserted job ID
      const inserted = await db
        .select()
        .from(jobs)
        .where(eq(jobs.externalId, payload.externalId))
        .limit(1);

      if (!inserted || inserted.length === 0) {
        throw new Error('Failed to retrieve inserted job');
      }

      return {
        success: true,
        jobId: inserted[0].id,
        message: `Job ingested successfully (ID: ${inserted[0].id})`,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        message: `Job ingestion failed: ${errorMessage}`,
      };
    }
  }

  /**
   * Batch ingest multiple jobs
   */
  static async ingestJobs(payloads: IncomingJobPayload[]): Promise<{
    success: boolean;
    ingested: number;
    failed: number;
    results: Array<{ externalId: string; success: boolean; message: string }>;
  }> {
    const results = [];
    let ingested = 0;
    let failed = 0;

    for (const payload of payloads) {
      const result = await this.ingestJob(payload);
      results.push({
        externalId: payload.externalId,
        success: result.success,
        message: result.message,
      });

      if (result.success) {
        ingested++;
      } else {
        failed++;
      }
    }

    return {
      success: failed === 0,
      ingested,
      failed,
      results,
    };
  }

  /**
   * Get ingestion statistics
   */
  static async getStats(): Promise<{
    totalJobs: number;
    jobsFromWebhooks: number;
    lastIngestionTime?: Date;
  }> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const allJobs = await db.select().from(jobs);
    const webhookJobs = allJobs.filter((j) => j.source === 'webhook');

    return {
      totalJobs: allJobs.length,
      jobsFromWebhooks: webhookJobs.length,
      lastIngestionTime: webhookJobs.length > 0 ? webhookJobs[0].createdAt : undefined,
    };
  }

  /**
   * Delete jobs older than specified days
   */
  static async cleanupOldJobs(daysOld: number = 90): Promise<{ deleted: number }> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    // This is a simplified version - in production, you'd use proper deletion
    // For now, just return a message
    return { deleted: 0 };
  }
}
