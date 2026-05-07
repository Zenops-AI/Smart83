/**
 * Bookmarks Store using Zustand
 * Manages bookmarked jobs with mock data
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Bookmark {
  id: string;
  jobId: string;
  createdAt: Date;
}

export interface BookmarksState {
  bookmarks: Map<string, Bookmark>;
  isLoading: boolean;
  error: string | null;

  // Actions
  addBookmark: (jobId: string) => void;
  removeBookmark: (jobId: string) => void;
  isBookmarked: (jobId: string) => boolean;
  getBookmarks: () => Bookmark[];
  getBookmarkCount: () => number;
  clearError: () => void;
}

export const useBookmarksStore = create<BookmarksState>()(
  persist(
    (set, get) => ({
      bookmarks: new Map<string, Bookmark>(),
      isLoading: false,
      error: null,

      addBookmark: (jobId: string) => {
        set((state) => {
          const newBookmarks = new Map(state.bookmarks);
          if (!newBookmarks.has(jobId)) {
            newBookmarks.set(jobId, {
              id: `bookmark_${Date.now()}`,
              jobId,
              createdAt: new Date(),
            });
          }
          return { bookmarks: newBookmarks };
        });
      },

      removeBookmark: (jobId: string) => {
        set((state) => {
          const newBookmarks = new Map(state.bookmarks);
          newBookmarks.delete(jobId);
          return { bookmarks: newBookmarks };
        });
      },

      isBookmarked: (jobId: string) => {
        return get().bookmarks.has(jobId);
      },

      getBookmarks: () => {
        return Array.from(get().bookmarks.values()).sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      },

      getBookmarkCount: () => {
        return get().bookmarks.size;
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'bookmarks-store',
      storage: {
        getItem: (name) => {
          const item = localStorage.getItem(name);
          if (!item) return null;
          const parsed = JSON.parse(item);
          return {
            state: {
              ...parsed.state,
              bookmarks: new Map(parsed.state.bookmarks),
            },
          };
        },
        setItem: (name, value) => {
          const toStore = {
            ...value,
            state: {
              ...value.state,
              bookmarks: Array.from(value.state.bookmarks.entries()),
            },
          };
          localStorage.setItem(name, JSON.stringify(toStore));
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);
