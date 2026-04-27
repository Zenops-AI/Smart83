# tRPC Migration Guide for Smart83 Mobile

This guide explains how to migrate the Smart83 mobile app from using the mock `apiClient` to the real typesafe tRPC API.

## Overview

The mobile app currently uses a mock Axios-based API client. By migrating to tRPC, you gain:
- **Type Safety**: Automatic type inference between frontend and backend
- **Real-time Sync**: Changes on the web app are immediately available on mobile
- **Single Source of Truth**: One API definition shared across all platforms

## Setup

### 1. Install Dependencies

Ensure your `package.json` includes tRPC packages:

```bash
pnpm add @trpc/react-query @trpc/client superjson
```

### 2. Configure tRPC Client

The `src/services/trpcClient.ts` file is already set up. It:
- Creates a tRPC client connected to your backend
- Automatically includes auth tokens from `useLocalStore`
- Uses `httpBatchLink` for efficient batching
- Shares the exact same `AppRouter` type as the web app

### 3. Update App.tsx to Wrap with tRPC Provider

Add the tRPC provider to your main app component:

```tsx
import { trpc, queryClient, createTrpcClient } from './src/services/trpcClient';
import { QueryClientProvider } from '@tanstack/react-query';

const trpcClient = createTrpcClient();

export default function App() {
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        {/* Your app content */}
      </QueryClientProvider>
    </trpc.Provider>
  );
}
```

## Migration Examples

### Before: Using Mock API

```tsx
import { mockApiClient } from '../services/mockApiClient';
import { useQuery } from '@tanstack/react-query';

const { data: jobFeed } = useQuery({
  queryKey: ['jobFeed'],
  queryFn: () => mockApiClient.getJobFeed(10),
});
```

### After: Using tRPC

```tsx
import { trpc } from '../services/trpcClient';

const { data: jobFeed } = trpc.jobs.list.useQuery({ limit: 10 });
```

## Available tRPC Procedures

All procedures are available under the `trpc` object:

### Jobs

```tsx
// List all jobs
const { data: jobs } = trpc.jobs.list.useQuery({
  isGovernment: true,
  requiresZ83: true,
  location: 'Cape Town',
  limit: 50,
});

// Get a single job
const { data: job } = trpc.jobs.getById.useQuery({ id: 123 });

// Bookmark a job (requires authentication)
const { mutate: bookmark } = trpc.jobs.bookmark.useMutation();
bookmark({ jobId: 123 });

// Apply for a job (requires authentication)
const { mutate: apply } = trpc.jobs.apply.useMutation();
apply({ jobId: 123, notes: 'Interested in this role' });
```

### Auth

```tsx
// Get current user
const { data: user } = trpc.auth.me.useQuery();

// Logout
const { mutate: logout } = trpc.auth.logout.useMutation();
logout();
```

## Migration Checklist

- [ ] Install tRPC dependencies
- [ ] Set up `trpcClient.ts` (already done)
- [ ] Update `App.tsx` to wrap with tRPC provider
- [ ] Replace `mockApiClient.getJobFeed()` with `trpc.jobs.list.useQuery()`
- [ ] Replace `mockApiClient.getJobDetail()` with `trpc.jobs.getById.useQuery()`
- [ ] Replace job apply logic with `trpc.jobs.apply.useMutation()`
- [ ] Replace job bookmark logic with `trpc.jobs.bookmark.useMutation()`
- [ ] Test all screens with real backend data
- [ ] Remove `mockApiClient` and `mockAuthService` files

## Configuration

Update `src/config/environment.ts` to point to your backend:

```typescript
export const config = {
  apiBaseUrl: 'https://your-smart83-backend.com', // or http://localhost:3000 for local dev
  apiTimeout: 10000,
};
```

## Troubleshooting

### "Cannot find module '@smart83/shared-types'"

The tRPC client imports types from the backend. Ensure the path in `trpcClient.ts` correctly points to your backend's `server/routers.ts`.

### "401 Unauthorized" errors

The tRPC client automatically includes auth tokens from `useLocalStore().activeSession.token`. Ensure the token is properly set after login.

### "Network request failed"

Check that:
1. Your backend is running and accessible at `config.apiBaseUrl`
2. CORS is properly configured on the backend
3. The database is connected and migrations have been run

## Next Steps

Once all screens are migrated to tRPC:
1. Remove the mock API client entirely
2. Test the full offline-first sync flow with real backend data
3. Deploy to production with confidence in type safety

---

For more information on tRPC, visit: https://trpc.io/docs
