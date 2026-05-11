import { useEffect, useRef, useState } from 'react';

/**
 * Application Intent Types
 */
export type IntentType = 'APPLY' | 'DISMISS' | 'SAVE' | 'UNSAVE';

/**
 * Outbox Entry - Immutable record of user intent
 */
export interface OutboxEntry {
  id: string;
  type: IntentType;
  jobId: string;
  timestamp: number;
  synced: boolean;
  syncAttempts: number;
  lastSyncError?: string;
  metadata?: Record<string, any>;
}

/**
 * Outbox Hook - Implements the Outbox Pattern for offline-first sync
 * 
 * The Outbox Pattern ensures reliable intent capture and background synchronization:
 * 1. User action (APPLY/DISMISS) is immediately recorded locally
 * 2. UI updates optimistically (card removed, counter updated)
 * 3. Intent queued in IndexedDB outbox
 * 4. Background sync attempts to send to backend
 * 5. On success: mark as synced, remove from outbox
 * 6. On failure: retry with exponential backoff
 * 7. On reconnect: automatically retry all pending intents
 */
export function useOutbox() {
  const [entries, setEntries] = useState<OutboxEntry[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error'>('idle');
  const dbRef = useRef<IDBDatabase | null>(null);
  const syncIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Initialize IndexedDB
  useEffect(() => {
    const initDB = async () => {
      return new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('Smart83', 1);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);

        request.onupgradeneeded = (event) => {
          const target = event.target as IDBOpenDBRequest;
          const db = target.result;

          // Create outbox store
          if (!db.objectStoreNames.contains('outbox')) {
            const store = db.createObjectStore('outbox', { keyPath: 'id' });
            store.createIndex('synced', 'synced', { unique: false });
            store.createIndex('timestamp', 'timestamp', { unique: false });
          }

          // Create applications store (for tracking submitted applications)
          if (!db.objectStoreNames.contains('applications')) {
            const store = db.createObjectStore('applications', { keyPath: 'id' });
            store.createIndex('jobId', 'jobId', { unique: false });
            store.createIndex('status', 'status', { unique: false });
          }
        };
      });
    };

    initDB()
      .then((db) => {
        dbRef.current = db;
        loadEntries();
      })
      .catch((error) => console.error('Failed to initialize IndexedDB:', error));

    return () => {
      if (dbRef.current) {
        dbRef.current.close();
      }
    };
  }, []);

  // Load entries from IndexedDB
  const loadEntries = async () => {
    if (!dbRef.current) return;

    return new Promise<void>((resolve) => {
      const transaction = dbRef.current!.transaction(['outbox'], 'readonly');
      const store = transaction.objectStore('outbox');
      const request = store.getAll();

      request.onsuccess = () => {
        setEntries(request.result);
        resolve();
      };

      request.onerror = () => {
        console.error('Failed to load outbox entries');
        resolve();
      };
    });
  };

  // Add entry to outbox
  const addEntry = async (type: IntentType, jobId: string, metadata?: Record<string, any>) => {
    if (!dbRef.current) return;

    const entry: OutboxEntry = {
      id: `${type}_${jobId}_${Date.now()}`,
      type,
      jobId,
      timestamp: Date.now(),
      synced: false,
      syncAttempts: 0,
      metadata,
    };

    return new Promise<void>((resolve) => {
      const transaction = dbRef.current!.transaction(['outbox'], 'readwrite');
      const store = transaction.objectStore('outbox');
      const request = store.add(entry);

      request.onsuccess = () => {
        setEntries((prev) => [...prev, entry]);
        resolve();
      };

      request.onerror = () => {
        console.error('Failed to add outbox entry');
        resolve();
      };
    });
  };

  // Sync entry to backend
  const syncEntry = async (entry: OutboxEntry): Promise<boolean> => {
    try {
      // Simulate backend sync - replace with actual API call
      const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: entry.jobId,
          type: entry.type,
          timestamp: entry.timestamp,
        }),
      }).catch(() => {
        // Network error - will retry later
        throw new Error('Network error');
      });

      if (!response || !response.ok) {
        throw new Error(`HTTP ${response?.status}`);
      }

      // Mark as synced
      if (dbRef.current) {
        return new Promise<boolean>((resolve) => {
          const transaction = dbRef.current!.transaction(['outbox'], 'readwrite');
          const store = transaction.objectStore('outbox');
          const updatedEntry = { ...entry, synced: true };
          const request = store.put(updatedEntry);

          request.onsuccess = () => {
            setEntries((prev) =>
              prev.map((e) => (e.id === entry.id ? updatedEntry : e))
            );
            resolve(true);
          };

          request.onerror = () => resolve(false);
        });
      }

      return true;
    } catch (error) {
      console.error('Sync error:', error);

      // Update sync attempts
      if (dbRef.current) {
        return new Promise<boolean>((resolve) => {
          const transaction = dbRef.current!.transaction(['outbox'], 'readwrite');
          const store = transaction.objectStore('outbox');
          const updatedEntry = {
            ...entry,
            syncAttempts: entry.syncAttempts + 1,
            lastSyncError: String(error),
          };
          const request = store.put(updatedEntry);

          request.onsuccess = () => {
            setEntries((prev) =>
              prev.map((e) => (e.id === entry.id ? updatedEntry : e))
            );
            resolve(false);
          };

          request.onerror = () => resolve(false);
        });
      }

      return false;
    }
  };

  // Sync all pending entries
  const syncAll = async () => {
    if (isSyncing) return;

    setIsSyncing(true);
    setSyncStatus('syncing');

    const pendingEntries = entries.filter((e) => !e.synced);

    for (const entry of pendingEntries) {
      // Exponential backoff: wait longer for retries
      const delay = Math.min(1000 * Math.pow(2, entry.syncAttempts), 30000);
      await new Promise((resolve) => setTimeout(resolve, delay));

      await syncEntry(entry);
    }

    setIsSyncing(false);
    setSyncStatus('idle');
  };

  // Setup periodic sync
  useEffect(() => {
    // Sync every 30 seconds
    syncIntervalRef.current = setInterval(() => {
      syncAll();
    }, 30000) as unknown as NodeJS.Timeout;

    // Also sync on online event
    const handleOnline = () => {
      console.log('Connection restored - syncing outbox');
      syncAll();
    };

    window.addEventListener('online', handleOnline);

    return () => {
      if (syncIntervalRef.current) {
        clearInterval(syncIntervalRef.current);
      }
      window.removeEventListener('online', handleOnline);
    };
  }, [entries, isSyncing]);

  // Get pending count
  const getPendingCount = () => entries.filter((e) => !e.synced).length;

  // Get synced count
  const getSyncedCount = () => entries.filter((e) => e.synced).length;

  return {
    entries,
    isSyncing,
    syncStatus,
    addEntry,
    syncAll,
    getPendingCount,
    getSyncedCount,
  };
}
