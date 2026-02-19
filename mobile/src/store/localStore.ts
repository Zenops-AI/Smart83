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
      },

      clearSession: () => {
        set({ activeSession: null });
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
    }),
    {
      name: 'smart83-local-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist critical data
      partialize: (state) => ({
        swipeOutbox: state.swipeOutbox,
        activeSession: state.activeSession,
      }),
    }
  )
);
