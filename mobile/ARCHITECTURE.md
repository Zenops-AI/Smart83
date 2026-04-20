# Smart83 Mobile Architecture

This document outlines the architecture of the `Smart83/mobile` project, which is a React Native mobile application built with Expo.

## 1. Overview

The `Smart83/mobile` project is a cross-platform mobile application designed to provide a job discovery and application platform, similar to its web counterpart. It leverages React Native and Expo for rapid development and deployment to iOS and Android devices.

## 2. Technology Stack

| Category         | Technology         | Description                                      |
| :--------------- | :----------------- | :----------------------------------------------- |
| **Mobile Framework** | React Native       | UI framework for building native mobile apps     |
|                  | Expo               | Framework for universal React applications       |
|                  | TypeScript         | Typed superset of JavaScript                     |
| **Navigation**   | React Navigation   | Routing and navigation for React Native apps     |
| **State Management** | Zustand            | Lightweight state management library             |
|                  | TanStack Query     | Data fetching, caching, and synchronization      |
| **Persistence**  | AsyncStorage       | Asynchronous, unencrypted, persistent data storage |
|                  | Expo SecureStore   | Secure key-value storage for sensitive data      |
| **Networking**   | Axios              | Promise-based HTTP client                        |
| **Other**        | Jest               | JavaScript testing framework                     |
|                  | Sentry             | Error tracking and performance monitoring        |

## 3. Project Structure

```
Smart83/mobile/
├── App.tsx             # Main application component, handles authentication flow and navigation
├── index.ts            # Entry point for Expo
├── package.json        # Project dependencies and scripts
├── src/
│   ├── components/     # Reusable UI components
│   ├── config/         # Configuration files (e.g., environment variables)
│   ├── navigation/     # Navigation setup and deep linking
│   │   └── linking.ts  # Deep linking configuration
│   ├── screens/        # Page-level components (e.g., LoginScreen, FeedScreen)
│   ├── services/       # Application services (API calls, notifications, sync)
│   │   ├── apiClient.ts    # Axios API client with interceptors
│   │   ├── featureFlags.ts # Feature flag management
│   │   ├── migrationService.ts # Data migration utilities
│   │   ├── notificationService.ts # Push notification handling
│   │   ├── performanceMonitoring.ts # Performance monitoring setup
│   │   ├── queryClient.ts  # TanStack Query client configuration
│   │   └── syncService.ts  # Offline-first data synchronization
│   ├── store/          # Zustand stores for client-side state
│   │   └── localStore.ts   # Central persisted Zustand store
│   ├── types/          # Mobile-specific TypeScript types
│   └── utils/          # Utility functions (e.g., security, accessibility)
└── tsconfig.json       # TypeScript configuration
```

## 4. Architectural Components

### 4.1. Main Application Flow (`App.tsx`)

The `App.tsx` file is the entry point for the mobile application. It orchestrates the main navigation flow, distinguishing between authenticated (`MainTabs`) and unauthenticated (`AuthStack`) states. It also initializes core services like session hydration, migrations, feature flags, and performance monitoring on app start.

- **Authentication Flow**: Users are directed to `AuthStack` (Login/Register screens) if not authenticated. Upon successful authentication, `MainTabs` (Feed, Applications, Profile, etc.) become accessible.
- **Initialization**: `useEffect` hooks manage the initialization of `localStore` (for session hydration), `migrationService`, `featureFlags`, and `performanceMonitoring`.
- **Notifications**: Handles registration for push notifications and listening for incoming notifications.

### 4.2. Navigation (`src/navigation/`)

`React Navigation` is used for managing the application's navigation stack and tabs.

- **Stack Navigator**: `createNativeStackNavigator` is used for the authentication flow (`AuthStack`).
- **Bottom Tab Navigator**: `createBottomTabNavigator` defines the main application tabs (`MainTabs`) for authenticated users, including screens like `Feed`, `Applications`, `Profile`, `Settings`, `AI Insights`, `Analytics`, and `Interview Prep`.
- **Deep Linking**: `linking.ts` configures deep linking, allowing the app to respond to specific URLs.

### 4.3. State Management (`src/store/`)

`Zustand` is the primary state management library, with `localStore.ts` serving as the central persisted store.

- **`localStore.ts`**: Manages `swipeOutbox` (for offline actions), `activeSession` (for authentication state), and UI/meta state. It uses `zustand/middleware` with `AsyncStorage` for persistence and `expo-secure-store` for sensitive session data.
- **`TanStack Query`**: Used for managing server-side data, providing caching, background refetching, and synchronization capabilities. Configured in `queryClient.ts`.

### 4.4. Services (`src/services/`)

The `services` directory encapsulates various application logic and external integrations.

- **`apiClient.ts`**: An Axios-based HTTP client that handles API requests, token injection, and token refreshing. It provides methods for authentication, job management, applications, profile updates, and document uploads.
- **`syncService.ts`**: Implements the offline-first synchronization logic, processing the `swipeOutbox` to send pending actions to the backend when connectivity is restored.
- **`notificationService.ts`**: Manages push notification permissions and listeners.
- **`featureFlags.ts`**: Handles remote feature flag synchronization.
- **`migrationService.ts`**: Manages data migrations for app updates.
- **`performanceMonitoring.ts`**: Integrates Sentry for performance monitoring.

## 5. Data Flow

1. **User Interaction**: User interacts with the mobile UI (e.g., swiping on jobs, updating profile).
2. **Local State/Outbox**: Actions either update local Zustand state directly or are added to the `swipeOutbox` for offline processing.
3. **API Calls**: For actions requiring backend interaction, `apiClient.ts` sends requests to the server.
4. **Synchronization**: `syncService.ts` periodically attempts to synchronize the `swipeOutbox` with the backend.
5. **Data Persistence**: Local data is persisted using `AsyncStorage` and `Expo SecureStore`.
6. **UI Updates**: The UI updates reactively based on changes in Zustand stores and `TanStack Query` data.

## 6. Deployment

The application is built and deployed using Expo, supporting both iOS and Android platforms.

## 7. Future Considerations

- **Backend Integration**: Fully integrate all API endpoints with the backend, moving away from mock data where applicable.
- **Error Handling**: Enhance global error handling and user feedback mechanisms.
- **Deep Linking**: Expand deep linking capabilities to cover more application states and improve user experience.

---

*Authored by Manus AI*
