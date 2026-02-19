import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { SwipeIntent } from '../types/api';

interface ActiveSession {
  userId: string;
  token: string;
  refreshToken: string;
  expiresAt: string;
}

interface LocalState {
  // Swipe Outbox
  swipeOutbox: SwipeIntent[];
  addSwipeIntent: (intent: Omit<SwipeIntent, 'id' | 'timestamp' | 'status' | 'retryCount'>) => void;
  updateSwipeIntent: (id: string, updates: Partial<SwipeIntent>) => void;
  removeSwipeIntent: (id: string) => void;
  clearSyncedIntents: () => void;

  // Active Session
  activeSession: ActiveSession | null;
  setActiveSession: (session: ActiveSession | null) => void;
  clearSession: () => void;

  // UI State
  needsAttentionSheet: {
    visible: boolean;
    message: string;
    field?: string;
    intentId?: string;
  } | null;
  showNeedsAttentionSheet: (message: string, field?: string, intentId?: string) => void;
  hideNeedsAttentionSheet: () => void;
  hydrateSession: () => Promise<void>;
  featureFlags: Record<string, boolean>;
  setFeatureFlag: (flag: string, enabled: boolean) => void;
  schemaVersion: number;
  setSchemaVersion: (version: number) => void;
}

export const useLocalStore = create<LocalState>()(
  persist(
    (set, get) => ({
      // Swipe Outbox
      swipeOutbox: [],
      
      addSwipeIntent: (intent) => {
        const newIntent: SwipeIntent = {
          ...intent,
          id: `intent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date().toISOString(),
          status: 'pending',
          retryCount: 0,
        };
        set((state) => ({
          swipeOutbox: [...state.swipeOutbox, newIntent],
        }));
      },

      updateSwipeIntent: (id, updates) => {
        set((state) => ({
          swipeOutbox: state.swipeOutbox.map((intent) =>
            intent.id === id ? { ...intent, ...updates } : intent
          ),
        }));
      },

      removeSwipeIntent: (id) => {
        set((state) => ({
          swipeOutbox: state.swipeOutbox.filter((intent) => intent.id !== id),
        }));
      },

      clearSyncedIntents: () => {
        set((state) => ({
          swipeOutbox: state.swipeOutbox.filter(
            (intent) => intent.status !== 'synced'
          ),
        }));
      },

      // Active Session
      activeSession: null,
      
      setActiveSession: (session) => {
        set({ activeSession: session });
        if (session) {
          import('../utils/security').then(({ securelyStore }) => {
            securelyStore('active_session', JSON.stringify(session));
          });
        } else {
          import('../utils/security').then(({ securelyDelete }) => {
            securelyDelete('active_session');
          });
        }
      },

      clearSession: () => {
        set({ activeSession: null });
        import('../utils/security').then(({ securelyDelete }) => {
          securelyDelete('active_session');
        });
      },

      // UI State
      needsAttentionSheet: null,
      
      showNeedsAttentionSheet: (message, field, intentId) => {
        set({
          needsAttentionSheet: {
            visible: true,
            message,
            field,
            intentId,
          },
        });
      },

      hideNeedsAttentionSheet: () => {
        set({ needsAttentionSheet: null });
      },

      hydrateSession: async () => {
        const { securelyRetrieve } = await import('../utils/security');
        const storedSession = await securelyRetrieve('active_session');
        if (storedSession) {
          try {
            set({ activeSession: JSON.parse(storedSession) });
          } catch (e) {
            console.error('Failed to parse stored session', e);
          }
        }
      },

      featureFlags: {},
      setFeatureFlag: (flag, enabled) => {
        set((state) => ({
          featureFlags: { ...state.featureFlags, [flag]: enabled },
        }));
      },

      schemaVersion: 0,
      setSchemaVersion: (version) => {
        set({ schemaVersion: version });
      },
    }),
    {
      name: 'smart83-local-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist non-sensitive critical data
      partialize: (state) => ({
        swipeOutbox: state.swipeOutbox,
        featureFlags: state.featureFlags,
        schemaVersion: state.schemaVersion,
        // activeSession is handled manually via SecureStore for security
      }),
    }
  )
);
