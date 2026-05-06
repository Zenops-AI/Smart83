/**
 * Job Ingestion Router - Public webhook endpoint for receiving jobs from external sources
 */

import { router, publicProcedure } from '../_core/trpc';
import { z } from 'zod';
import { JobIngestionService } from '../services/jobIngestionService';
import { WebhookService } from '../services/webhookService';
import crypto from 'crypto';

const incomingJobSchema = z.object({
  title: z.string().min(1),
  company: z.string().min(1),
  description: z.string().min(1),
  location: z.string().min(1),
  salary: z.string().optional(),
  salaryMin: z.number().optional(),
  salaryMax: z.number().optional(),
  employmentType: z.string().optional(),
  isRemote: z.boolean().optional(),
  isGovernment: z.boolean().optional(),
  requiresZ83: z.boolean().optional(),
  externalId: z.string().min(1),
  externalUrl: z.string().url().optional(),
  source: z.string().optional(),
});

export const jobIngestionRouter = router({
  /**
   * Webhook endpoint for receiving jobs from external sources
   * Expected headers:
   * - X-Webhook-Signature: HMAC-SHA256 signature of the payload
   * - X-Webhook-Secret: Secret key for verification (optional, for testing)
   */
  ingestJob: publicProcedure
    .input(incomingJobSchema)
    .mutation(async ({ input, ctx }) => {
      try {
        // Verify webhook signature if provided
        const signature = ctx.req.headers['x-webhook-signature'] as string;
        const secret = ctx.req.headers['x-webhook-secret'] as string;

        if (signature && secret) {
          const payload = JSON.stringify(input);
          const expectedSignature = crypto
            .createHmac('sha256', secret)
            .update(payload)
            .digest('hex');

          if (signature !== expectedSignature) {
            throw new Error('Invalid webhook signature');
          }
        }

        // Ingest the job
        const result = await JobIngestionService.ingestJob(input);

        if (result.success) {
          // Trigger webhook for other subscribers
          await WebhookService.triggerWebhooks('job.created', {
            jobId: result.jobId,
            title: input.title,
            company: input.company,
            externalId: input.externalId,
          });
        }

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          success: false,
          message: `Job ingestion failed: ${errorMessage}`,
        };
      }
    }),

  /**
   * Batch ingest multiple jobs
   */
  ingestJobs: publicProcedure
    .input(z.array(incomingJobSchema))
    .mutation(async ({ input, ctx }) => {
      try {
        // Verify webhook signature if provided
        const signature = ctx.req.headers['x-webhook-signature'] as string;
        const secret = ctx.req.headers['x-webhook-secret'] as string;

        if (signature && secret) {
          const payload = JSON.stringify(input);
          const expectedSignature = crypto
            .createHmac('sha256', secret)
            .update(payload)
            .digest('hex');

          if (signature !== expectedSignature) {
            throw new Error('Invalid webhook signature');
          }
        }

        // Ingest jobs
        const result = await JobIngestionService.ingestJobs(input);

        // Trigger webhooks for successful ingestions
        if (result.ingested > 0) {
          await WebhookService.triggerWebhooks('job.batch_created', {
            ingested: result.ingested,
            failed: result.failed,
            total: input.length,
          });
        }

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
          success: false,
          ingested: 0,
          failed: input.length,
          message: `Batch ingestion failed: ${errorMessage}`,
          results: [],
        };
      }
    }),

  /**
   * Get ingestion statistics
   */
  getStats: publicProcedure.query(async () => {
    try {
      const stats = await JobIngestionService.getStats();
      return {
        success: true,
        ...stats,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        message: `Failed to get stats: ${errorMessage}`,
      };
    }
  }),

  /**
   * Health check endpoint
   */
  health: publicProcedure.query(async () => {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      message: 'Job ingestion service is running',
    };
  }),
});
