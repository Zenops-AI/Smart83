/**
 * IndexedDB Persistence Layer for Job Bookmarks
 * Provides offline-first storage with sync capabilities
 */

export interface BookmarkedJob {
  id: string;
  jobId: string;
  jobTitle: string;
  employer?: string;
  location?: string;
  salary?: string;
  jobUrl?: string;
  notes?: string;
  createdAt: number; // timestamp
  syncStatus: "pending" | "synced" | "failed";
}

const DB_NAME = "smart83-bookmarks";
const DB_VERSION = 1;
const STORE_NAME = "bookmarks";

let db: IDBDatabase | null = null;

/**
 * Initialize IndexedDB database
 */
export async function initBookmarksDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = event => {
      const database = (event.target as IDBOpenDBRequest).result;

      // Create bookmarks object store
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("jobId", "jobId", { unique: false });
        store.createIndex("syncStatus", "syncStatus", { unique: false });
        store.createIndex("createdAt", "createdAt", { unique: false });
      }
    };
  });
}

/**
 * Get database instance
 */
async function getDB(): Promise<IDBDatabase> {
  if (!db) {
    db = await initBookmarksDB();
  }
  return db;
}

/**
 * Add a bookmark
 */
export async function addBookmark(
  bookmark: Omit<BookmarkedJob, "id" | "syncStatus">
): Promise<BookmarkedJob> {
  const database = await getDB();
  const bookmarkWithMeta: BookmarkedJob = {
    id: `${bookmark.jobId}-${Date.now()}`,
    ...bookmark,
    syncStatus: "pending",
  };

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(bookmarkWithMeta);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(bookmarkWithMeta);
  });
}

/**
 * Remove a bookmark
 */
export async function removeBookmark(id: string): Promise<void> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

/**
 * Get all bookmarks
 */
export async function getAllBookmarks(): Promise<BookmarkedJob[]> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Get bookmarks by sync status
 */
export async function getBookmarksByStatus(
  status: "pending" | "synced" | "failed"
): Promise<BookmarkedJob[]> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index("syncStatus");
    const request = index.getAll(status);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Check if a job is bookmarked
 */
export async function isJobBookmarked(jobId: string): Promise<boolean> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index("jobId");
    const request = index.getAll(jobId);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result.length > 0);
  });
}

/**
 * Update bookmark sync status
 */
export async function updateBookmarkSyncStatus(
  id: string,
  status: "pending" | "synced" | "failed"
): Promise<void> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const getRequest = store.get(id);

    getRequest.onerror = () => reject(getRequest.error);
    getRequest.onsuccess = () => {
      const bookmark = getRequest.result;
      if (bookmark) {
        bookmark.syncStatus = status;
        const updateRequest = store.put(bookmark);
        updateRequest.onerror = () => reject(updateRequest.error);
        updateRequest.onsuccess = () => resolve();
      } else {
        reject(new Error("Bookmark not found"));
      }
    };
  });
}

/**
 * Update bookmark notes
 */
export async function updateBookmarkNotes(
  id: string,
  notes: string
): Promise<void> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const getRequest = store.get(id);

    getRequest.onerror = () => reject(getRequest.error);
    getRequest.onsuccess = () => {
      const bookmark = getRequest.result;
      if (bookmark) {
        bookmark.notes = notes;
        const updateRequest = store.put(bookmark);
        updateRequest.onerror = () => reject(updateRequest.error);
        updateRequest.onsuccess = () => resolve();
      } else {
        reject(new Error("Bookmark not found"));
      }
    };
  });
}

/**
 * Clear all bookmarks (for testing)
 */
export async function clearAllBookmarks(): Promise<void> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.clear();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

/**
 * Get bookmark count
 */
export async function getBookmarkCount(): Promise<number> {
  const database = await getDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.count();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}
