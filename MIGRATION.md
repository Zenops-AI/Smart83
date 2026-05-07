# Smart83 Monorepo Migration Guide

## Overview

This document outlines the consolidation of 4 separate repositories into a single monorepo using pnpm workspaces and Turborepo.

### Previous Repositories
1. Zenops-AI/Smart83 - Backend/API
2. Zenops-AI/smart83-frontend - Frontend React app
3. Zenops-AI/smart83-shared-types - Shared types
4. Zenops-AI/smart83-enhanced - Enhanced version with JWT, webhooks

## Migration Timeline

### Phase 1: Structure ✅
- Monorepo directory structure created
- pnpm workspace configured
- Turborepo build pipeline configured
- Root package.json setup

### Phase 2: Copy Code (In Progress)
Migrate code from old repos to new package structure:

\`\`\`bash
# From smart83-shared-types
cp -r ../smart83-shared-types/src/* packages/libs/shared-types/src/

# From smart83-frontend
cp -r ../smart83-frontend/src/* packages/apps/web/src/

# From Smart83
cp -r ../Smart83/server/* packages/services/api-gateway/src/

# From smart83-enhanced (new services and libraries)
cp -r ../smart83-enhanced/server/services/* packages/services/
cp -r ../smart83-enhanced/drizzle/* packages/libs/database/
cp -r ../smart83-enhanced/server/services/jwtAuthService.ts packages/libs/auth/src/
\`\`\`

### Phase 3: Update Dependencies
- Update all imports to use workspace packages
- Resolve dependency conflicts
- Test build and type checking

### Phase 4: Testing & Validation
- Run all tests
- Verify builds
- Update CI/CD workflows

### Phase 5: Deploy & Cleanup
- Merge to main
- Archive old repositories
- Update documentation

## Package Configurations

Each package has a \`package.json\` with:
- Workspace references: \`"@smart83/shared-types": "workspace:*"\`
- Build scripts: \`tsc\`, \`vite build\`, etc.
- Turbo configuration for cache and dependencies

## Managing Dependencies

### Install all dependencies
\`\`\`bash
pnpm install
\`\`\`

### Add dependency to specific package
\`\`\`bash
pnpm add lodash --filter @smart83/api-gateway
\`\`\`

### Add dev dependency to specific package
\`\`\`bash
pnpm add -D vitest --filter @smart83/api-gateway
\`\`\`

## Building

### Build all packages
\`\`\`bash
pnpm build
\`\`\`

### Build with cache visualization
\`\`\`bash
pnpm build -- --graph
\`\`\`

### Build specific package
\`\`\`bash
pnpm build --filter @smart83/api-gateway
\`\`\`

## Development

### Start all services
\`\`\`bash
pnpm dev
\`\`\`

### Start specific service
\`\`\`bash
pnpm dev --filter @smart83/web
\`\`\`

## Testing

### Run all tests
\`\`\`bash
pnpm test
\`\`\`

### Run tests in watch mode
\`\`\`bash
pnpm test -- --watch
\`\`\`

### Run tests for specific package
\`\`\`bash
pnpm test --filter @smart83/api-gateway
\`\`\`

## Troubleshooting

### Node modules issues
\`\`\`bash
pnpm clean
pnpm install
\`\`\`

### Cache issues
\`\`\`bash
rm -rf .turbo
pnpm build
\`\`\`

### Dependency resolution
\`\`\`bash
pnpm ls
pnpm why package-name
\`\`\`

## CI/CD Updates

Update your GitHub Actions workflows:

\`\`\`yaml
- uses: pnpm/action-setup@v2
  with:
    version: 8
- uses: actions/setup-node@v4
  with:
    node-version: 18
    cache: 'pnpm'

- run: pnpm install
- run: pnpm build
- run: pnpm test
\`\`\`

## Next Steps

1. Copy code from old repositories
2. Update all imports to use workspace packages
3. Run \`pnpm install && pnpm build && pnpm test\`
4. Fix any issues
5. Submit PR for review
6. Merge to main
7. Archive old repositories
