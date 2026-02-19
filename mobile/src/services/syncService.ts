import { mockApiClient } from './mockApiClient';
import { useLocalStore } from '../store/localStore';

class SyncService {
  private isRunning = false;
  private intervalId: NodeJS.Timeout | null = null;

  start() {
    if (this.isRunning) {
      console.log('SyncService already running');
      return;
    }

    this.isRunning = true;
    console.log('SyncService started');

    // Process queue immediately
    this.processQueue();

    // Then process every 10 seconds
    this.intervalId = setInterval(() => {
      this.processQueue();
    }, 10000);
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    console.log('SyncService stopped');
  }

  async processQueue() {
    const { swipeOutbox, updateSwipeIntent, removeSwipeIntent, showNeedsAttentionSheet } =
      useLocalStore.getState();

    // Get pending intents
    const pendingIntents = swipeOutbox.filter(
      (intent) => intent.status === 'pending' || intent.status === 'failed'
    );

    if (pendingIntents.length === 0) {
      return;
    }

    console.log(`Processing ${pendingIntents.length} pending intents`);

    for (const intent of pendingIntents) {
      try {
        // Mark as syncing
        updateSwipeIntent(intent.id, { status: 'syncing' });

        // Attempt to sync with backend
        await mockApiClient.submitSwipeIntent(intent.jobId, intent.action);

        // Success - mark as synced
        updateSwipeIntent(intent.id, { status: 'synced' });

        // Remove synced intents after a delay
        setTimeout(() => {
          removeSwipeIntent(intent.id);
        }, 2000);

        console.log(`Successfully synced intent ${intent.id}`);
      } catch (error: any) {
        console.error(`Failed to sync intent ${intent.id}:`, error);

        // Check if user input is needed
        if (error.needsUserInput) {
          // Show needs attention sheet
          showNeedsAttentionSheet(error.message, error.field, intent.id);

          // Mark as failed but don't retry automatically
          updateSwipeIntent(intent.id, {
            status: 'failed',
            retryCount: intent.retryCount + 1,
          });
        } else {
          // Regular error - retry with exponential backoff
          const maxRetries = 5;
          if (intent.retryCount < maxRetries) {
            // Calculate delay: 2^retryCount * 1000ms (1s, 2s, 4s, 8s, 16s)
            const delay = Math.pow(2, intent.retryCount) * 1000;
            
            console.log(`Retrying intent ${intent.id} in ${delay}ms (attempt ${intent.retryCount + 1})`);
            
            setTimeout(() => {
              updateSwipeIntent(intent.id, {
                status: 'pending',
                retryCount: intent.retryCount + 1,
              });
            }, delay);
          } else {
            // Max retries reached
            updateSwipeIntent(intent.id, {
              status: 'failed',
              retryCount: intent.retryCount + 1,
            });
          }
        }
      }
    }
  }

  // Manual trigger for immediate sync
  async syncNow() {
    await this.processQueue();
  }
}

export const syncService = new SyncService();
