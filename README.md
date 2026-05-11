# Smart83 Monorepo

This repository consolidates all Smart83 related projects into a single monorepo for easier management and development.

## Structure

- `packages/apps/`: User-facing applications.
  - `admin/`: Admin dashboard.
  - `web/`: Web application.
  - `frontend/`: Original mobile-first frontend.
  - `enhanced-version/`: Production-ready full-stack version.
- `packages/services/`: Backend services.
  - `api-gateway/`: Main API entry point.
  - `analytics/`: Analytics service.
  - `job-ingestion/`: Service for ingesting job data.
  - `z83-processor/`: Service for processing Z83 forms.
- `packages/libs/`: Shared libraries and utilities.
  - `database/`: Database schema and client.
  - `shared-types/`: Shared TypeScript interfaces and types.
  - `auth/`: Shared authentication logic.
  - `api-client/`: Shared API client.
  - `ui-components/`: Shared UI components.

## Development

This monorepo uses [pnpm](https://pnpm.io/) and [Turborepo](https://turbo.build/).

### Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Run development servers:
   ```bash
   pnpm dev
   ```

3. Build all projects:
   ```bash
   pnpm build
   ```

## License

MIT
