# Smart83 - Job Discovery Platform for South Africa

A comprehensive job discovery and hiring platform with support for job seekers, employers, and government agencies.

## 🚀 Quick Start

```bash
# Install dependencies
pnpm install

# Start all services
pnpm dev

# Build all packages
pnpm build

# Run tests
pnpm test

# Type check
pnpm type-check

# Format code
pnpm format
```

## 📦 Packages

### Apps
- **@smart83/web** - Main web application
- **@smart83/admin** - Admin dashboard

### Services
- **@smart83/api-gateway** - tRPC API server
- **@smart83/job-ingestion** - Webhook job ingestion service
- **@smart83/z83-processor** - Z83 form processing service
- **@smart83/analytics** - Analytics and reporting service

### Libraries
- **@smart83/shared-types** - Shared TypeScript types
- **@smart83/database** - Drizzle ORM and schema
- **@smart83/auth** - Authentication utilities
- **@smart83/api-client** - tRPC client
- **@smart83/ui-components** - Shared React components

## 📁 Directory Structure

```
Smart83/
├── packages/
│   ├── apps/
│   │   ├── web/                    # Main web app
│   │   └── admin/                  # Admin dashboard
│   ├── services/
│   │   ├── api-gateway/            # tRPC API
│   │   ├── job-ingestion/          # Job ingestion service
│   │   ├── z83-processor/          # Z83 processor
│   │   └── analytics/              # Analytics service
│   └── libs/
│       ├── shared-types/           # Shared types
│       ├── database/               # Drizzle ORM
│       ├── auth/                   # Auth utilities
│       ├── api-client/             # tRPC client
│       └── ui-components/          # UI components
├── infrastructure/
│   ├── docker/
│   ├── k8s/
│   └── terraform/
├── docs/
├── pnpm-workspace.yaml
├── turbo.json
└── package.json
```

## 🔧 Development

### Running a specific package
```bash
# Web app
cd packages/apps/web && pnpm dev

# API Gateway
cd packages/services/api-gateway && pnpm dev
```

### Building
```bash
# Build everything
pnpm build

# Build specific package
cd packages/apps/web && pnpm build
```

### Testing
```bash
# Run all tests
pnpm test

# Watch mode
pnpm test -- --watch
```

## 📚 Documentation

See the [docs/](./docs/) directory for detailed documentation:
- [Architecture](./docs/ARCHITECTURE.md)
- [API Documentation](./docs/API.md)
- [Database Schema](./docs/DATABASE.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Migration Guide](./MIGRATION.md)

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Run tests and linting
4. Submit a PR

## 📄 License

MIT
