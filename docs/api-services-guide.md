# Smart83 API & Services Guide

This document provides a detailed overview of the core services and API interaction patterns used in the Smart83 mobile application.

## 1. Core Services

### 1.1. `MigrationService`
Handles local database schema versioning.
- **Location:** `src/services/migrationService.ts`
- **Functionality:** Runs on app startup, applies pending migrations, and includes a rollback mechanism to the previous state if a migration fails.

### 1.2. `FeatureFlagService`
Manages remote feature toggles and gradual rollouts.
- **Location:** `src/services/featureFlags.ts`
- **Functionality:** Supports deterministic rollouts based on user ID hashing. Synchronizes with remote config on app launch.

### 1.3. `SyncService`
Manages the offline-first synchronization of swipe intents.
- **Location:** `src/services/syncService.ts`
- **Functionality:** Monitors network status and processes the `swipeOutbox`. Implements exponential backoff for retries (1s, 2s, 4s, 8s, 16s).

### 1.4. `PerformanceMonitoringService`
Tracks app performance metrics.
- **Location:** `src/services/performanceMonitoring.ts`
- **Functionality:** Records app startup time, screen load times, and API latency.

### 1.5. `ImageCachingService`
Optimizes asset loading.
- **Location:** `src/services/imageCaching.ts`
- **Functionality:** Pre-fetches remote images (e.g., company logos) to ensure smooth scrolling and swiping.

---

## 2. API Interaction Patterns

### 2.1. `ApiClient`
The base client for all network requests.
- **Location:** `src/services/apiClient.ts`
- **Pattern:** Uses `axios` with interceptors for automatic token injection from `SecureStore`.

### 2.2. Server State Management
We use **TanStack Query** for all server-side data.
- **Pattern:** 
    - Use `useQuery` for fetching data (e.g., `jobFeed`).
    - Use `useMutation` for actions that change data.
    - Always implement `queryKey` based on filters to ensure correct caching.

---

## 3. Security Best Practices

1.  **Never store PII in AsyncStorage.** Use `SecureStore` for tokens and sensitive user data.
2.  **Sanitize all inputs** before sending to the `z83Generator`.
3.  **Use the `security.ts` utility** for all cryptographic operations and secure storage access.

---

## 4. Error Handling

- **Global Boundary:** The `ErrorBoundary` component wraps the entire app to catch and log unhandled exceptions.
- **Service Errors:** Services should throw descriptive errors that can be caught by UI components to show user-friendly messages via the `NeedsAttentionSheet`.
