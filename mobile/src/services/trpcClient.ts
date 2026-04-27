/**
 * tRPC Client for Smart83 Mobile App
 * 
 * Provides typesafe API access to the Smart83 backend from React Native.
 * Replaces the mock Axios client with real tRPC procedures.
 */

import { createTRPCReact } from '@trpc/react-query';
import { httpBatchLink } from '@trpc/client';
import { QueryClient } from '@tanstack/react-query';
import superjson from 'superjson';
import type { AppRouter } from '../../../smart83-frontend/server/routers';
import { useLocalStore } from '../store/localStore';
import { config } from '../config/environment';

/**
 * Create tRPC client for React Native
 * This shares the exact same type definitions as the web app
 */
export const trpc = createTRPCReact<AppRouter>();

/**
 * Create React Query client for data caching
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    },
  },
});

/**
 * Create tRPC client with httpBatchLink
 * Automatically includes auth token from local store
 */
export function createTrpcClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: `${config.apiBaseUrl}/api/trpc`,
        transformer: superjson,
        fetch(input, init) {
          return fetch(input, {
            ...(init ?? {}),
            credentials: 'include',
            headers: {
              ...(init?.headers ?? {}),
              // Add auth token from local store
              Authorization: `Bearer ${useLocalStore.getState().activeSession?.token || ''}`,
            },
          });
        },
      }),
    ],
  });
}
