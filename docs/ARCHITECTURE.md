# Smart83 Architecture

## Overview

Smart83 is built as a monorepo using pnpm workspaces and Turborepo for efficient development and building.

## Technology Stack

### Frontend
- React 19
- Vite (build tool)
- Tailwind CSS (styling)
- TypeScript

### Backend
- Node.js + Express
- tRPC (RPC framework)
- Drizzle ORM
- MySQL

### Shared
- TypeScript
- pnpm (package manager)
- Turborepo (build orchestration)

## Package Structure

### Applications
- \`web\`: Main user-facing application
- \`admin\`: Admin dashboard

### Services
- \`api-gateway\`: Main tRPC API server
- \`job-ingestion\`: Webhook-based job ingestion
- \`z83-processor\`: Government Z83 form processing
- \`analytics\`: Analytics and reporting engine

### Libraries
- \`shared-types\`: TypeScript types shared across packages
- \`database\`: Drizzle ORM and database schema
- \`auth\`: Authentication and JWT utilities
- \`api-client\`: tRPC client for frontend
- \`ui-components\`: Shared React components

## Data Flow

\`\`\`
External Data Sources
        ↓
    Job Ingestion Service
        ↓
    API Gateway (tRPC)
        ↙        ↘
    Web App    Admin App
        ↓
   Database
        ↓
   Analytics Service
\`\`\`

## Deployment

Each service can be deployed independently:

1. Build: \`pnpm build\`
2. Services run on Docker containers
3. Orchestrated by Kubernetes
4. Infrastructure managed by Terraform

## Development Workflow

1. All code is in a single monorepo
2. Dependencies managed via pnpm workspaces
3. Build cache managed by Turborepo
4. Services can be developed in isolation or together
