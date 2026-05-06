/**
 * Webhooks Router - tRPC procedures for webhook management
 */

import { router, protectedProcedure } from '../_core/trpc';
import { z } from 'zod';
import { WebhookService } from '../services/webhookService';

export const webhooksRouter = router({
  /**
   * Create a new webhook
   */
  create: protectedProcedure
    .input(
      z.object({
        url: z.string().url('Invalid webhook URL'),
        events: z.array(z.string()).min(1, 'At least one event must be selected'),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error('User not authenticated');

      const webhook = await WebhookService.createWebhook(
        ctx.user.id,
        input.url,
        input.events,
      );

      return webhook;
    }),

  /**
   * Get all webhooks for the current user
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    if (!ctx.user) throw new Error('User not authenticated');

    const webhooks = await WebhookService.getUserWebhooks(ctx.user.id);
    return webhooks;
  }),

  /**
   * Get a specific webhook
   */
  get: protectedProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error('User not authenticated');

      const webhook = await WebhookService.getWebhook(input.id);

      // Verify ownership
      if (webhook.userId !== ctx.user.id) {
        throw new Error('Unauthorized');
      }

      return webhook;
    }),

  /**
   * Update a webhook
   */
  update: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        url: z.string().url().optional(),
        events: z.array(z.string()).optional(),
        isActive: z.boolean().optional(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error('User not authenticated');

      const webhook = await WebhookService.getWebhook(input.id);

      // Verify ownership
      if (webhook.userId !== ctx.user.id) {
        throw new Error('Unauthorized');
      }

      const updated = await WebhookService.updateWebhook(
        input.id,
        input.url,
        input.events,
        input.isActive,
      );

      return updated;
    }),

  /**
   * Delete a webhook
   */
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error('User not authenticated');

      const webhook = await WebhookService.getWebhook(input.id);

      // Verify ownership
      if (webhook.userId !== ctx.user.id) {
        throw new Error('Unauthorized');
      }

      await WebhookService.deleteWebhook(input.id);

      return { success: true };
    }),

  /**
   * Get webhook delivery logs
   */
  getLogs: protectedProcedure
    .input(
      z.object({
        webhookId: z.number(),
        limit: z.number().default(50),
      }),
    )
    .query(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error('User not authenticated');

      const webhook = await WebhookService.getWebhook(input.webhookId);

      // Verify ownership
      if (webhook.userId !== ctx.user.id) {
        throw new Error('Unauthorized');
      }

      const logs = await WebhookService.getWebhookLogs(
        input.webhookId,
        input.limit,
      );

      return logs;
    }),

  /**
   * Test webhook delivery
   */
  test: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (!ctx.user) throw new Error('User not authenticated');

      const webhook = await WebhookService.getWebhook(input.id);

      // Verify ownership
      if (webhook.userId !== ctx.user.id) {
        throw new Error('Unauthorized');
      }

      const testPayload = {
        eventType: 'webhook.test',
        data: {
          message: 'This is a test webhook delivery',
          timestamp: new Date().toISOString(),
        },
        timestamp: Date.now(),
      };

      const success = await WebhookService.deliverWebhook(webhook, testPayload);

      return {
        success,
        message: success
          ? 'Webhook test delivered successfully'
          : 'Webhook test delivery failed',
      };
    }),

  /**
   * Get available webhook events
   */
  getAvailableEvents: protectedProcedure.query(async () => {
    return [
      'user.created',
      'user.updated',
      'user.deleted',
      'invitation.created',
      'invitation.accepted',
      'invitation.rejected',
      'job.created',
      'job.updated',
      'job.deleted',
      'application.submitted',
      'application.accepted',
      'application.rejected',
      'webhook.test',
    ];
  }),
});
