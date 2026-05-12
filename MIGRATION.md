# Migration Guide: Smart83 Monorepo Consolidation

This document outlines the process of migrating from the original separate repositories to the unified Smart83 monorepo.

## Original Repositories
1. `Zenops-AI/Smart83` (Original Backend)
2. `Zenops-AI/smart83-frontend` (Original Frontend)
3. `Zenops-AI/smart83-shared-types` (Shared Types)
4. `Zenops-AI/smart83-enhanced` (Enhanced Features)

## Consolidation Steps
- Created a pnpm workspace structure.
- Migrated core logic into `packages/services` and `packages/libs`.
- Preserved legacy versions in `packages/apps/frontend` and `packages/apps/enhanced-version`.
- Unified dependency management using Turborepo.

## How to Migrate Your Local Work
1. Clone the new monorepo: `git clone https://github.com/Zenops-AI/Smart83.git`
2. Identify the package relevant to your work (e.g., `packages/apps/web`).
3. Copy your local changes into the corresponding package directory.
4. Run `pnpm install` at the root.
