import { getDb } from '../db';
import { webhooks, webhookLogs, users } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';
import crypto from 'crypto';

export interface WebhookPayload {
  eventType: string;
  data: Record<string, any>;
  timestamp: number;
}

export interface WebhookConfig {
  url: string;
  events: string[];
  secret: string;
  active: boolean;
}

/**
 * Webhook Service - Manages webhook creation, delivery, and verification
 */
export class WebhookService {
  /**
   * Create a new webhook for a user
   */
  static async createWebhook(
    userId: number,
    url: string,
    events: string[],
  ): Promise<{ id: number; secret: string }> {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const secret = crypto.randomBytes(32).toString('hex');

    const result = await db
      .insert(webhooks)
      .values({
        userId,
        url,
        events: JSON.stringify(events),
        secret,
        isActive: true,
      });

    // Get the inserted webhook ID
    const inserted = await db
      .select()
      .from(webhooks)
      .where(eq(webhooks.secret, secret))
      .limit(1);

    if (!inserted || inserted.length === 0) {
      throw new Error('Failed to create webhook');
    }

    return { id: inserted[0].id, secret };
  }

  /**
   * Get all webhooks for a user
   */
  static async getUserWebhooks(userId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const userWebhooks = await db
      .select()
      .from(webhooks)
      .where(eq(webhooks.userId, userId));

    return userWebhooks.map((wh) => ({
      ...wh,
      events: wh.events ? JSON.parse(JSON.stringify(wh.events)) : [],
    }));
  }

  /**
   * Get a specific webhook by ID
   */
  static async getWebhook(webhookId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const webhook = await db
      .select()
      .from(webhooks)
      .where(eq(webhooks.id, webhookId));

    if (!webhook || webhook.length === 0) {
      throw new Error('Webhook not found');
    }

    return {
      ...webhook[0],
      events: webhook[0].events ? JSON.parse(JSON.stringify(webhook[0].events)) : [],
    };
  }

  /**
   * Update a webhook
   */
  static async updateWebhook(
    webhookId: number,
    url?: string,
    events?: string[],
    isActive?: boolean,
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const updates: any = {};
    if (url) updates.url = url;
    if (events) updates.events = JSON.stringify(events);
    if (isActive !== undefined) updates.isActive = isActive;

    await db
      .update(webhooks)
      .set(updates)
      .where(eq(webhooks.id, webhookId));

    return this.getWebhook(webhookId);
  }

  /**
   * Delete a webhook
   */
  static async deleteWebhook(webhookId: number) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    await db.delete(webhooks).where(eq(webhooks.id, webhookId));
  }

  /**
   * Generate HMAC signature for webhook payload
   */
  static generateSignature(payload: string, secret: string): string {
    return crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
  }

  /**
   * Verify webhook signature
   */
  static verifySignature(
    payload: string,
    signature: string,
    secret: string,
  ): boolean {
    const expectedSignature = this.generateSignature(payload, secret);
    return crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature),
    );
  }

  /**
   * Log webhook delivery attempt
   */
  static async logWebhookDelivery(
    webhookId: number,
    eventType: string,
    payload: string,
    statusCode: number,
    response: string,
    retryCount = 0,
  ) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    await db.insert(webhookLogs).values({
      webhookId,
      eventType,
      payload: JSON.parse(payload),
      statusCode,
      response,
      retryCount,
    });
  }

  /**
   * Get webhook delivery logs
   */
  static async getWebhookLogs(webhookId: number, limit = 50) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    const logs = await db
      .select()
      .from(webhookLogs)
      .where(eq(webhookLogs.webhookId, webhookId))
      .limit(limit);

    return logs;
  }

  /**
   * Deliver webhook payload with retry logic
   */
  static async deliverWebhook(
    webhook: any,
    payload: WebhookPayload,
    maxRetries = 3,
  ): Promise<boolean> {
    const payloadString = JSON.stringify(payload);
    const signature = this.generateSignature(payloadString, webhook.secret);

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const response = await fetch(webhook.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Webhook-Signature': signature,
            'X-Webhook-ID': webhook.id.toString(),
            'X-Webhook-Event': payload.eventType,
          },
          body: payloadString,
        });

        const responseText = await response.text();

        await this.logWebhookDelivery(
          webhook.id,
          payload.eventType,
          payloadString,
          response.status,
          responseText,
          attempt - 1,
        );

        if (response.ok) {
          return true;
        }

        // Retry on server errors
        if (response.status >= 500 && attempt < maxRetries) {
          const backoffMs = Math.pow(2, attempt - 1) * 1000;
          await new Promise((resolve) => setTimeout(resolve, backoffMs));
          continue;
        }

        return false;
      } catch (error) {
        await this.logWebhookDelivery(
          webhook.id,
          payload.eventType,
          payloadString,
          0,
          '',
          attempt - 1,
        );

        if (attempt < maxRetries) {
          const backoffMs = Math.pow(2, attempt - 1) * 1000;
          await new Promise((resolve) => setTimeout(resolve, backoffMs));
          continue;
        }

        return false;
      }
    }

    return false;
  }

  /**
   * Trigger webhook for all subscribed users
   */
  static async triggerWebhooks(eventType: string, data: Record<string, any>) {
    const db = await getDb();
    if (!db) throw new Error('Database connection failed');

    // Get all active webhooks subscribed to this event
    const allWebhooks = await db.select().from(webhooks);

    const payload: WebhookPayload = {
      eventType,
      data,
      timestamp: Date.now(),
    };

    for (const webhook of allWebhooks) {
      const events = webhook.events ? JSON.parse(JSON.stringify(webhook.events)) : [];
      if (Array.isArray(events) && events.includes(eventType) && webhook.isActive) {
        // Fire and forget - don't wait for delivery
        this.deliverWebhook(webhook, payload).catch((error) => {
          console.error(`Failed to deliver webhook ${webhook.id}:`, error);
        });
      }
    }
  }
}
