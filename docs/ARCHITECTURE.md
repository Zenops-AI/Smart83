# Smart83 System Architecture

## Overview
Smart83 is a job discovery platform for South Africa, built with a monorepo architecture to ensure consistency across services and applications.

## Components
- **Apps**: Frontend interfaces (Web, Admin, Legacy).
- **Services**: Microservices handling specific domains (API Gateway, Analytics, Job Ingestion, Z83 Processing).
- **Libs**: Shared logic, types, and UI components.

## Tech Stack
- **Frontend**: React, Vite, TailwindCSS, Shadcn/UI.
- **Backend**: Node.js, Express, tRPC.
- **Database**: MySQL with Drizzle ORM.
- **Monorepo Tools**: pnpm, Turborepo.
