/**
 * Auth Store using Zustand
 * Manages authentication state with mock data
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  mockLogin,
  mockRegister,
  mockLogout,
  mockGetCurrentUser,
  mockGetTokens,
  mockRefreshTokens,
  mockRequestPasswordReset,
  mockResetPassword,
  type MockUser,
  type AuthTokens,
} from '@/services/mockAuthService';

export interface AuthState {
  user: MockUser | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;

  // Actions
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<boolean>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  resetPassword: (email: string, newPassword: string) => Promise<boolean>;
  clearError: () => void;
  setUser: (user: MockUser | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: mockGetCurrentUser(),
      tokens: mockGetTokens(),
      isLoading: false,
      error: null,
      isAuthenticated: mockGetCurrentUser() !== null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await mockLogin(email, password);
          if (response.success && response.user && response.tokens) {
            set({
              user: response.user,
              tokens: response.tokens,
              isAuthenticated: true,
              isLoading: false,
            });
            return true;
          } else {
            set({
              error: response.error || 'Login failed',
              isLoading: false,
            });
            return false;
          }
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Login failed',
            isLoading: false,
          });
          return false;
        }
      },

      register: async (
        email: string,
        password: string,
        firstName: string,
        lastName: string
      ) => {
        set({ isLoading: true, error: null });
        try {
          const response = await mockRegister(email, password, firstName, lastName);
          if (response.success && response.user && response.tokens) {
            set({
              user: response.user,
              tokens: response.tokens,
              isAuthenticated: true,
              isLoading: false,
            });
            return true;
          } else {
            set({
              error: response.error || 'Registration failed',
              isLoading: false,
            });
            return false;
          }
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Registration failed',
            isLoading: false,
          });
          return false;
        }
      },

      logout: async () => {
        set({ isLoading: true });
        try {
          await mockLogout();
          set({
            user: null,
            tokens: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Logout failed',
            isLoading: false,
          });
        }
      },

      refreshTokens: async () => {
        set({ isLoading: true });
        try {
          const response = await mockRefreshTokens();
          if (response.success && response.tokens) {
            set({
              tokens: response.tokens,
              isLoading: false,
            });
            return true;
          } else {
            set({
              error: response.error || 'Token refresh failed',
              isLoading: false,
            });
            return false;
          }
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Token refresh failed',
            isLoading: false,
          });
          return false;
        }
      },

      requestPasswordReset: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await mockRequestPasswordReset(email);
          if (response.success) {
            set({ isLoading: false });
            return true;
          } else {
            set({
              error: response.error || 'Password reset request failed',
              isLoading: false,
            });
            return false;
          }
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Password reset request failed',
            isLoading: false,
          });
          return false;
        }
      },

      resetPassword: async (email: string, newPassword: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await mockResetPassword(email, newPassword);
          if (response.success) {
            set({ isLoading: false });
            return true;
          } else {
            set({
              error: response.error || 'Password reset failed',
              isLoading: false,
            });
            return false;
          }
        } catch (err) {
          set({
            error: err instanceof Error ? err.message : 'Password reset failed',
            isLoading: false,
          });
          return false;
        }
      },

      clearError: () => set({ error: null }),

      setUser: (user: MockUser | null) => {
        set({
          user,
          isAuthenticated: user !== null,
        });
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
