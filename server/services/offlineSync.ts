/**
 * Offline-First Sync Service
 * Handles background synchronization of queued actions with exponential backoff
 */

import {
  getPendingSyncItems,
  updateSyncQueueStatus,
  createApplication,
  updateApplicationStatus,
} from "../db";

export interface SyncItem {
  id: number;
  userId: number;
  action: string;
  payload: any;
  status: string | null;
  retries: number | null;
}

const MAX_RETRIES = 5;
const BASE_DELAY = 1000; // 1 second

/**
 * Calculate exponential backoff delay
 */
export function getBackoffDelay(retries: number): number {
  return BASE_DELAY * Math.pow(2, retries);
}

/**
 * Process a single sync item
 */
export async function processSyncItem(item: SyncItem): Promise<boolean> {
  try {
    switch (item.action) {
      case "APPLY":
        await createApplication({
          userId: item.userId,
          jobId: item.payload.jobId,
          status: "submitted",
          appliedAt: new Date(),
          submittedAt: new Date(),
        });
        break;

      case "UPDATE_PROFILE":
        // Profile update would be handled separately
        break;

      case "DISMISS":
        // Track dismissal in analytics
        break;

      default:
        throw new Error(`Unknown action: ${item.action}`);
    }

    await updateSyncQueueStatus(item.id, "synced");
    return true;
  } catch (error) {
    const retries = ((item.retries as number) ?? 0) + 1;
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";

    if (retries >= MAX_RETRIES) {
      await updateSyncQueueStatus(item.id, "failed", errorMessage);
      return false;
    }

    await updateSyncQueueStatus(item.id, "pending", errorMessage);
    return false;
  }
}

/**
 * Sync all pending items for a user
 */
export async function syncUserQueue(
  userId: number
): Promise<{ synced: number; failed: number }> {
  const pendingItems = await getPendingSyncItems(userId);
  let synced = 0;
  let failed = 0;

  for (const item of pendingItems) {
    const success = await processSyncItem(item);
    if (success) {
      synced++;
    } else {
      failed++;
    }
  }

  return { synced, failed };
}
