/**
 * Tests for Auth Store
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { useAuthStore } from './authStore';

describe('Auth Store', () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Reset store state
    useAuthStore.setState({
      user: null,
      tokens: null,
      isLoading: false,
      error: null,
      isAuthenticated: false,
    });
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should initialize with no user', () => {
    const state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });

  it('should register a new user', async () => {
    const store = useAuthStore.getState();
    const success = await store.register('newuser@example.com', 'Password123', 'John', 'Doe');

    const state = useAuthStore.getState();
    expect(success).toBe(true);
    expect(state.user).not.toBeNull();
    expect(state.user?.email).toBe('newuser@example.com');
    expect(state.user?.firstName).toBe('John');
    expect(state.isAuthenticated).toBe(true);
  });

  it('should not register with invalid email', async () => {
    const store = useAuthStore.getState();
    const success = await store.register('invalidemail', 'Password123', 'John', 'Doe');

    const state = useAuthStore.getState();
    expect(success).toBe(false);
    expect(state.error).toBeTruthy();
  });

  it('should not register with weak password', async () => {
    const store = useAuthStore.getState();
    const success = await store.register('user@example.com', 'weak', 'John', 'Doe');

    const state = useAuthStore.getState();
    expect(success).toBe(false);
    expect(state.error).toBeTruthy();
  });

  it('should not register duplicate email', async () => {
    const store = useAuthStore.getState();

    // First registration
    await store.register('user@example.com', 'Password123', 'John', 'Doe');

    // Second registration with same email
    const success = await store.register('user@example.com', 'Password123', 'Jane', 'Smith');

    const state = useAuthStore.getState();
    expect(success).toBe(false);
    expect(state.error).toContain('already registered');
  });

  it('should login with valid credentials', async () => {
    const store = useAuthStore.getState();

    // Register first
    await store.register('user@example.com', 'Password123', 'John', 'Doe');

    // Clear state
    await store.logout();

    // Login
    const success = await store.login('user@example.com', 'Password123');

    const state = useAuthStore.getState();
    expect(success).toBe(true);
    expect(state.user?.email).toBe('user@example.com');
    expect(state.isAuthenticated).toBe(true);
  });

  it('should not login with invalid email', async () => {
    const store = useAuthStore.getState();
    const success = await store.login('nonexistent@example.com', 'Password123');

    const state = useAuthStore.getState();
    expect(success).toBe(false);
    expect(state.error).toBeTruthy();
  });

  it('should logout user', async () => {
    const store = useAuthStore.getState();

    // Register and login
    await store.register('user@example.com', 'Password123', 'John', 'Doe');
    let state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);

    // Logout
    await store.logout();

    state = useAuthStore.getState();
    expect(state.user).toBeNull();
    expect(state.isAuthenticated).toBe(false);
    expect(state.tokens).toBeNull();
  });

  it('should refresh tokens', async () => {
    const store = useAuthStore.getState();

    // Register
    await store.register('user@example.com', 'Password123', 'John', 'Doe');
    let state = useAuthStore.getState();
    const oldTokens = state.tokens;

    // Refresh
    const success = await store.refreshTokens();

    state = useAuthStore.getState();
    expect(success).toBe(true);
    expect(state.tokens).not.toBeNull();
    expect(state.tokens?.accessToken).not.toBe(oldTokens?.accessToken);
  });

  it('should clear error', () => {
    const store = useAuthStore.getState();
    store.clearError();
    const state = useAuthStore.getState();
    expect(state.error).toBeNull();
  });

  it('should set user', () => {
    const store = useAuthStore.getState();
    const mockUser = {
      id: 'user_123',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      createdAt: new Date(),
    };

    store.setUser(mockUser);

    const state = useAuthStore.getState();
    expect(state.user).toEqual(mockUser);
    expect(state.isAuthenticated).toBe(true);
  });

  it('should persist state to localStorage', async () => {
    const store = useAuthStore.getState();
    await store.register('user@example.com', 'Password123', 'John', 'Doe');

    // Check localStorage
    const stored = localStorage.getItem('auth-store');
    expect(stored).toBeTruthy();

    const parsed = JSON.parse(stored!);
    expect(parsed.state.user?.email).toBe('user@example.com');
  });
});
