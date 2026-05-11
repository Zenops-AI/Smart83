# Smart83 Frontend Architecture

This document outlines the architecture of the `smart83-frontend` repository, which comprises a web application built with React, Vite, and a Node.js/Express backend with tRPC.

## 1. Overview

The `smart83-frontend` project is a full-stack application designed to provide a job discovery and application platform. It features a React-based client-side application and a Node.js/Express backend that serves the client and provides API endpoints.

## 2. Technology Stack

| Category         | Technology       | Description                                      |
| :--------------- | :--------------- | :----------------------------------------------- |
| **Frontend**     | React            | UI library for building user interfaces          |
|                  | Vite             | Fast frontend build tool                         |
|                  | TypeScript       | Typed superset of JavaScript                     |
|                  | TailwindCSS      | Utility-first CSS framework                      |
|                  | Radix UI         | Unstyled, accessible UI components               |
|                  | Zustand          | State management library                         |
|                  | TanStack Query   | Data fetching and caching                        |
| **Backend**      | Node.js          | JavaScript runtime                               |
|                  | Express          | Web application framework                        |
|                  | tRPC             | End-to-end typesafe APIs                         |
|                  | TypeScript       | Typed superset of JavaScript                     |
| **Database**     | MySQL            | Relational database                              |
|                  | Drizzle ORM      | TypeScript ORM for relational databases          |
| **Authentication** | Manus-Oauth      | OAuth integration (inferred from scaffold type)  |
| **Other**        | pnpm             | Fast, disk space efficient package manager       |
|                  | Vitest           | Unit testing framework                           |
|                  | Prettier         | Code formatter                                   |

## 3. Project Structure

```
smart83-frontend/
├── client/             # Frontend application source code
│   ├── public/         # Static assets
│   ├── src/            # React source code
│   │   ├── App.tsx     # Main application component, handles routing and state
│   │   ├── components/ # Reusable UI components
│   │   ├── contexts/   # React Contexts for global state/theming
│   │   ├── hooks/      # Custom React hooks
│   │   ├── lib/        # Utility functions and API clients
│   │   ├── pages/      # Page-level components
│   │   ├── services/   # Frontend services (e.g., API calls)
│   │   ├── stores/     # Zustand stores for client-side state
│   │   └── types/      # Frontend-specific TypeScript types
├── drizzle/            # Drizzle ORM schema and migrations
├── docs/               # Documentation files
├── server/             # Backend application source code
│   ├── _core/          # Core server utilities (tRPC context, OAuth, Vite setup)
│   ├── auth.logout.test.ts # Authentication logout test
│   ├── db.ts           # Database connection and utility functions
│   ├── index.ts        # Main server entry point (production)
│   ├── routers.ts      # tRPC root router definition
│   └── storage.ts      # Storage utility for file uploads
├── shared/             # Shared types and utilities between frontend and backend
│   ├── _core/          # Core shared utilities
│   └── types.ts        # Unified type exports
├── package.json        # Project dependencies and scripts
├── tsconfig.json       # TypeScript configuration
└── vite.config.ts      # Vite configuration
```

## 4. Architectural Components

### 4.1. Frontend Application (`client/`)

The frontend is a single-page application (SPA) built with React. The `App.tsx` file acts as the main application shell, managing internal routing (using `useState` for page switching rather than a traditional URL router for most navigation) and global state. Authentication is handled via `useAuthStore().isAuthenticated`, which gates access to various parts of the application.

Key features and components include:

- **State Management**: `Zustand` stores (`authStore`, `profileStore`, `bookmarksStore`) are used for client-side state management. `TanStack Query` handles data fetching, caching, and synchronization with the backend.
- **UI Components**: `Radix UI` provides accessible, unstyled components, which are then styled using `TailwindCSS`.
- **Routing**: Internal page switching is primarily managed within `App.tsx` using React `useState`, with conditional rendering for different views like `discovery`, `profile`, `applications`, `security`, `settings`, `support`, `saved-jobs`, `user-profile`, `login`, `signup`, and `password-reset`.
- **Job Management**: The `SwipeDeck` component is central to job discovery, allowing users to interact with job listings. Job details are displayed in `JobDetailsModal`.
- **Profile Management**: `Z83ProfileEditor` and `DocumentVault` handle user profile and document storage.
- **Offline-first**: The `useOutbox` hook implements an offline-first pattern, queuing actions (like applying or dismissing jobs) for synchronization when connectivity is available.

### 4.2. Backend Services (`server/`)

The backend is a Node.js/Express application that serves the static frontend assets in production and exposes a tRPC API. The `server/_core/index.ts` file is the primary entry point for the backend, setting up Express, tRPC middleware, and OAuth routes.

Key aspects of the backend:

- **API Layer**: `tRPC` is used to create end-to-end typesafe APIs, defined in `server/routers.ts`. This router composes various feature-specific routers (currently `systemRouter` and an inline `auth` router).
- **Authentication**: OAuth routes are registered via `registerOAuthRoutes` in `server/_core/oauth.ts`, and authentication context is managed in `server/_core/context.ts`.
- **Database Interaction**: `Drizzle ORM` is used for interacting with the MySQL database. The schema is defined in `drizzle/schema.ts`, and database utility functions are in `server/db.ts`.
- **File Storage**: `server/storage.ts` provides utilities for interacting with an external storage service (e.g., S3) for file uploads and downloads.
- **Development vs. Production**: The server dynamically configures itself based on `NODE_ENV`, using Vite for development and serving static files from `dist/public` in production.

### 4.3. Shared Components (`shared/`)

The `shared/` directory contains TypeScript types and utilities that are used by both the frontend and backend, ensuring type consistency across the full stack. `shared/types.ts` acts as a unified entry point for these shared definitions.

## 5. Data Flow

1. **User Interaction**: The user interacts with the React frontend, triggering actions (e.g., applying for a job, updating profile).
2. **Frontend State/API Call**: These actions either update local Zustand state or initiate API calls to the tRPC backend.
3. **tRPC Backend**: The backend receives API requests, authenticates them, and interacts with the MySQL database via Drizzle ORM.
4. **External Services**: The backend may interact with external services for file storage (e.g., S3) or other functionalities.
5. **Data Persistence**: Data is persisted in the MySQL database.
6. **Frontend Update**: The frontend receives responses from the backend, updates its state (via TanStack Query and Zustand), and re-renders the UI.

## 6. Deployment

The application is built using Vite for the frontend and esbuild for the backend, producing static assets and a Node.js server bundle. The `start` script runs the compiled Node.js server, which serves the static frontend and handles API requests.

## 7. Future Considerations

- **Routing**: The current internal routing in `App.tsx` could be refactored to use a dedicated client-side router (e.g., `wouter` which is already installed) for better URL management and navigation.
- **Modularization**: As the application grows, further modularization of both frontend components and backend tRPC routers will be beneficial.
- **Error Handling**: Implement more comprehensive global error handling and logging across both frontend and backend.

---

*Authored by Manus AI*
