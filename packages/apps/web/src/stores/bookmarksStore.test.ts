/**
 * Tests for Bookmarks Store
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useBookmarksStore } from './bookmarksStore';

describe('Bookmarks Store', () => {
  beforeEach(() => {
    localStorage.clear();
    useBookmarksStore.setState({
      bookmarks: new Map(),
      isLoading: false,
      error: null,
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with empty bookmarks', () => {
    const state = useBookmarksStore.getState();
    expect(state.bookmarks.size).toBe(0);
  });

  it('should add a bookmark', () => {
    const store = useBookmarksStore.getState();
    store.addBookmark('job_123');

    expect(store.isBookmarked('job_123')).toBe(true);
    expect(store.getBookmarkCount()).toBe(1);
  });

  it('should not add duplicate bookmarks', () => {
    const store = useBookmarksStore.getState();
    store.addBookmark('job_123');
    store.addBookmark('job_123');

    expect(store.getBookmarkCount()).toBe(1);
  });

  it('should remove a bookmark', () => {
    const store = useBookmarksStore.getState();
    store.addBookmark('job_123');
    expect(store.isBookmarked('job_123')).toBe(true);

    store.removeBookmark('job_123');
    expect(store.isBookmarked('job_123')).toBe(false);
    expect(store.getBookmarkCount()).toBe(0);
  });

  it('should check if job is bookmarked', () => {
    const store = useBookmarksStore.getState();
    store.addBookmark('job_123');

    expect(store.isBookmarked('job_123')).toBe(true);
    expect(store.isBookmarked('job_456')).toBe(false);
  });

  it('should get all bookmarks sorted by date', () => {
    const store = useBookmarksStore.getState();
    store.addBookmark('job_123');
    store.addBookmark('job_456');
    store.addBookmark('job_789');

    const state = useBookmarksStore.getState();
    const bookmarks = state.getBookmarks();
    expect(bookmarks.length).toBe(3);
    // Oldest first (job_123 was added first)
    expect(bookmarks[0].jobId).toBe('job_123');
  });

  it('should get bookmark count', () => {
    const store = useBookmarksStore.getState();
    expect(store.getBookmarkCount()).toBe(0);

    store.addBookmark('job_123');
    expect(store.getBookmarkCount()).toBe(1);

    store.addBookmark('job_456');
    expect(store.getBookmarkCount()).toBe(2);

    store.removeBookmark('job_123');
    expect(store.getBookmarkCount()).toBe(1);
  });

  it('should clear error', () => {
    const store = useBookmarksStore.getState();
    useBookmarksStore.setState({ error: 'Test error' });
    store.clearError();
    expect(store.error).toBeNull();
  });

  it('should persist bookmarks to localStorage', () => {
    const store = useBookmarksStore.getState();
    store.addBookmark('job_123');
    store.addBookmark('job_456');

    const stored = localStorage.getItem('bookmarks-store');
    expect(stored).toBeTruthy();

    const parsed = JSON.parse(stored!);
    expect(parsed.state.bookmarks.length).toBe(2);
  });

  it('should handle multiple bookmarks', () => {
    const store = useBookmarksStore.getState();

    const jobIds = ['job_1', 'job_2', 'job_3', 'job_4', 'job_5'];
    jobIds.forEach((id) => store.addBookmark(id));

    expect(store.getBookmarkCount()).toBe(5);
    jobIds.forEach((id) => {
      expect(store.isBookmarked(id)).toBe(true);
    });

    store.removeBookmark('job_3');
    expect(store.getBookmarkCount()).toBe(4);
    expect(store.isBookmarked('job_3')).toBe(false);
  });
});
