import { useEffect, useState, useCallback } from 'react';
import { trpc } from '@/lib/trpc';
import {
  addBookmark as dbAddBookmark,
  removeBookmark as dbRemoveBookmark,
  getAllBookmarks,
  isJobBookmarked,
  updateBookmarkSyncStatus,
  updateBookmarkNotes,
  getBookmarksByStatus,
  initBookmarksDB,
} from '@/lib/bookmarksDB';
import type { BookmarkedJob } from '@/lib/bookmarksDB';
import { toast } from 'sonner';

export interface UseBookmarksResult {
  bookmarks: BookmarkedJob[];
  isLoading: boolean;
  addBookmark: (job: any, notes?: string) => Promise<void>;
  removeBookmark: (id: string) => Promise<void>;
  isBookmarked: (jobId: string) => Promise<boolean>;
  updateNotes: (id: string, notes: string) => Promise<void>;
  syncBookmarks: () => Promise<void>;
  bookmarkCount: number;
}

/**
 * Hook for managing job bookmarks with offline-first persistence
 */
export function useBookmarks(): UseBookmarksResult {
  const [bookmarks, setBookmarks] = useState<BookmarkedJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [bookmarkCount, setBookmarkCount] = useState(0);

  // tRPC mutations for backend sync
  const createBookmarkMutation = trpc.bookmarks.create.useMutation();
  const deleteBookmarkMutation = trpc.bookmarks.delete.useMutation();
  const listBookmarksQuery = trpc.bookmarks.list.useQuery(undefined, { enabled: false });

  /**
   * Initialize IndexedDB and load bookmarks
   */
  useEffect(() => {
    const init = async () => {
      try {
        await initBookmarksDB();
        const stored = await getAllBookmarks();
        setBookmarks(stored);
        setBookmarkCount(stored.length);
      } catch (error) {
        console.error('Failed to initialize bookmarks:', error);
        toast.error('Failed to load bookmarks');
      } finally {
        setIsLoading(false);
      }
    };

    init();
  }, []);

  /**
   * Add a bookmark
   */
  const addBookmark = useCallback(
    async (job: any, notes?: string) => {
      try {
        const bookmark = await dbAddBookmark({
          jobId: job.id,
          jobTitle: job.title,
          employer: job.employer,
          location: job.location,
          salary: job.salary,
          jobUrl: job.url,
          notes,
          createdAt: Date.now(),
        });

        setBookmarks((prev) => [...prev, bookmark]);
        setBookmarkCount((prev) => prev + 1);

        // Sync to backend
        try {
          await createBookmarkMutation.mutateAsync({
            jobId: job.id,
            jobTitle: job.title,
            employer: job.employer,
            location: job.location,
            salary: job.salary,
            jobUrl: job.url,
            notes,
          });

          // Update sync status
          await updateBookmarkSyncStatus(bookmark.id, 'synced');
          setBookmarks((prev) =>
            prev.map((b) =>
              b.id === bookmark.id ? { ...b, syncStatus: 'synced' } : b
            )
          );
        } catch (error) {
          console.warn('Failed to sync bookmark to backend:', error);
          // Keep local bookmark even if backend sync fails
        }

        toast.success(`Saved "${job.title}"`);
      } catch (error) {
        console.error('Failed to add bookmark:', error);
        toast.error('Failed to save job');
      }
    },
    [createBookmarkMutation]
  );

  /**
   * Remove a bookmark
   */
  const removeBookmark = useCallback(
    async (id: string) => {
      try {
        const bookmark = bookmarks.find((b) => b.id === id);
        if (!bookmark) return;

        await dbRemoveBookmark(id);
        setBookmarks((prev) => prev.filter((b) => b.id !== id));
        setBookmarkCount((prev) => Math.max(0, prev - 1));

        // Sync deletion to backend
        try {
          await deleteBookmarkMutation.mutateAsync({ jobId: bookmark.jobId });
        } catch (error) {
          console.warn('Failed to sync bookmark deletion:', error);
        }

        toast.success('Removed from saved jobs');
      } catch (error) {
        console.error('Failed to remove bookmark:', error);
        toast.error('Failed to remove bookmark');
      }
    },
    [bookmarks, deleteBookmarkMutation]
  );

  /**
   * Check if a job is bookmarked
   */
  const checkIsBookmarked = useCallback(async (jobId: string): Promise<boolean> => {
    try {
      return await isJobBookmarked(jobId);
    } catch (error) {
      console.error('Failed to check bookmark status:', error);
      return false;
    }
  }, []);

  /**
   * Update bookmark notes
   */
  const updateNotes = useCallback(async (id: string, notes: string) => {
    try {
      await updateBookmarkNotes(id, notes);
      setBookmarks((prev) =>
        prev.map((b) => (b.id === id ? { ...b, notes } : b))
      );
      toast.success('Notes updated');
    } catch (error) {
      console.error('Failed to update notes:', error);
      toast.error('Failed to update notes');
    }
  }, []);

  /**
   * Sync pending bookmarks to backend
   */
  const syncBookmarks = useCallback(async () => {
    try {
      const pending = await getBookmarksByStatus('pending');

      for (const bookmark of pending) {
        try {
          await createBookmarkMutation.mutateAsync({
            jobId: bookmark.jobId,
            jobTitle: bookmark.jobTitle,
            employer: bookmark.employer,
            location: bookmark.location,
            salary: bookmark.salary,
            jobUrl: bookmark.jobUrl,
            notes: bookmark.notes,
          });

          await updateBookmarkSyncStatus(bookmark.id, 'synced');
        } catch (error) {
          console.warn(`Failed to sync bookmark ${bookmark.id}:`, error);
          await updateBookmarkSyncStatus(bookmark.id, 'failed');
        }
      }

      // Reload bookmarks after sync
      const updated = await getAllBookmarks();
      setBookmarks(updated);

      if (pending.length > 0) {
        toast.success(`Synced ${pending.length} bookmarks`);
      }
    } catch (error) {
      console.error('Failed to sync bookmarks:', error);
      toast.error('Failed to sync bookmarks');
    }
  }, [createBookmarkMutation]);

  return {
    bookmarks,
    isLoading,
    addBookmark,
    removeBookmark,
    isBookmarked: checkIsBookmarked,
    updateNotes,
    syncBookmarks,
    bookmarkCount,
  };
}
