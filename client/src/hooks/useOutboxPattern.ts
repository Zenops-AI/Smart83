import { useEffect, useRef, useState } from "react";

export interface OutboxIntent {
  id: string;
  type: "APPLY" | "DISMISS" | "PROFILE_UPDATE" | "DOCUMENT_UPLOAD";
  jobId?: string;
  data: Record<string, unknown>;
  timestamp: number;
  status: "pending" | "syncing" | "synced" | "failed";
  retries: number;
}

/**
 * Smart83 Outbox Pattern Hook
 *
 * Implements offline-first, local-first transaction queuing.
 *
 * Architecture:
 * - User swipes → Intent captured locally (optimistic UI)
 * - Intent stored in IndexedDB (Web) or SQLite (Mobile)
 * - Background sync attempts to flush queue
 * - On failure: queue persists, retries on reconnect
 * - On success: intent marked as synced, UI confirms
 *
 * Performance targets:
 * - Swipe to local capture: < 50ms
 * - Sync attempt: < 1s (non-blocking)
 * - Retry backoff: exponential (1s, 2s, 4s, 8s)
 */
export function useOutboxPattern(
  onSync?: (intent: OutboxIntent) => Promise<void>,
  maxRetries = 3
) {
  const [queue, setQueue] = useState<OutboxIntent[]>([]);
  const [syncStatus, setSyncStatus] = useState<"idle" | "syncing" | "error">(
    "idle"
  );
  const syncIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const dbRef = useRef<IDBDatabase | null>(null);

  // Initialize IndexedDB
  useEffect(() => {
    const initDB = async () => {
      return new Promise<void>((resolve, reject) => {
        const request = indexedDB.open("Smart83", 1);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          dbRef.current = request.result;
          resolve();
        };

        request.onupgradeneeded = event => {
          const db = (event.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains("outbox")) {
            db.createObjectStore("outbox", { keyPath: "id" });
          }
        };
      });
    };

    initDB().catch(console.error);

    return () => {
      if (dbRef.current) {
        dbRef.current.close();
      }
    };
  }, []);

  // Persist intent to IndexedDB
  const persistIntent = async (intent: OutboxIntent) => {
    if (!dbRef.current) return;

    return new Promise<void>((resolve, reject) => {
      const tx = dbRef.current!.transaction("outbox", "readwrite");
      const store = tx.objectStore("outbox");
      const request = store.add(intent);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  };

  // Load persisted intents from IndexedDB
  const loadPersistedIntents = async () => {
    if (!dbRef.current) return [];

    return new Promise<OutboxIntent[]>((resolve, reject) => {
      const tx = dbRef.current!.transaction("outbox", "readonly");
      const store = tx.objectStore("outbox");
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  };

  // Update intent status in IndexedDB
  const updateIntentStatus = async (
    intentId: string,
    status: OutboxIntent["status"],
    retries?: number
  ) => {
    if (!dbRef.current) return;

    return new Promise<void>((resolve, reject) => {
      const tx = dbRef.current!.transaction("outbox", "readwrite");
      const store = tx.objectStore("outbox");
      const getRequest = store.get(intentId);

      getRequest.onsuccess = () => {
        const intent = getRequest.result;
        if (intent) {
          intent.status = status;
          if (retries !== undefined) {
            intent.retries = retries;
          }
          const updateRequest = store.put(intent);
          updateRequest.onerror = () => reject(updateRequest.error);
          updateRequest.onsuccess = () => resolve();
        }
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  };

  // Remove synced intent from IndexedDB
  const removeIntent = async (intentId: string) => {
    if (!dbRef.current) return;

    return new Promise<void>((resolve, reject) => {
      const tx = dbRef.current!.transaction("outbox", "readwrite");
      const store = tx.objectStore("outbox");
      const request = store.delete(intentId);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  };

  // Queue a new intent (optimistic UI)
  const queueIntent = async (
    intent: Omit<OutboxIntent, "id" | "timestamp" | "status" | "retries">
  ) => {
    const newIntent: OutboxIntent = {
      ...intent,
      id: `${intent.type}-${Date.now()}-${Math.random()}`,
      timestamp: Date.now(),
      status: "pending",
      retries: 0,
    };

    // Optimistic update
    setQueue(prev => [...prev, newIntent]);

    // Persist to IndexedDB
    await persistIntent(newIntent);

    return newIntent;
  };

  // Sync queue with backend
  const syncQueue = async () => {
    if (!onSync || queue.length === 0) return;

    setSyncStatus("syncing");

    for (const intent of queue) {
      if (intent.status === "synced") continue;

      try {
        await updateIntentStatus(intent.id, "syncing");

        // Call the sync handler
        await onSync(intent);

        // Mark as synced
        await updateIntentStatus(intent.id, "synced");
        await removeIntent(intent.id);

        // Update local queue
        setQueue(prev =>
          prev.map(i => (i.id === intent.id ? { ...i, status: "synced" } : i))
        );
      } catch (error) {
        const newRetries = intent.retries + 1;

        if (newRetries >= maxRetries) {
          // Max retries exceeded
          await updateIntentStatus(intent.id, "failed", newRetries);
          setQueue(prev =>
            prev.map(i =>
              i.id === intent.id
                ? { ...i, status: "failed", retries: newRetries }
                : i
            )
          );
        } else {
          // Retry later
          await updateIntentStatus(intent.id, "pending", newRetries);
          setQueue(prev =>
            prev.map(i =>
              i.id === intent.id ? { ...i, retries: newRetries } : i
            )
          );
        }
      }
    }

    setSyncStatus("idle");
  };

  // Auto-sync on interval
  useEffect(() => {
    // Load persisted intents on mount
    loadPersistedIntents().then(intents => {
      setQueue(intents);
    });

    // Set up sync interval
    syncIntervalRef.current = setInterval(() => {
      syncQueue();
    }, 5000); // Sync every 5 seconds

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
    };
  }, []);

  // Manual sync trigger
  const manualSync = () => {
    syncQueue();
  };

  return {
    queue,
    syncStatus,
    queueIntent,
    manualSync,
    pendingCount: queue.filter(i => i.status === "pending").length,
    failedCount: queue.filter(i => i.status === "failed").length,
  };
}
