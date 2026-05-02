# Smart83 Ecosystem Integration Guide

## Phase 1: Integrate smart83-shared-types

### Step 1.1: Add Shared Types as Dependency

```bash
# In smart83-enhanced/package.json
{
  "dependencies": {
    "@smart83/shared-types": "^1.0.0"
  }
}
```

### Step 1.2: Shared Types Structure

The `@smart83/shared-types` package exports:

**Models:**
- `JobModel` - Job listing interface
- `UserModel` - User profile interface
- `ApplicationModel` - Job application interface
- `BookmarkModel` - Saved job interface
- `ProfileModel` - User profile data

**API Types:**
- `AuthAPI` - Authentication endpoints
- `JobsAPI` - Job listing endpoints
- `ApplicationsAPI` - Application management
- `BookmarksAPI` - Bookmark operations
- `NotificationsAPI` - Notification types
- `MessagesAPI` - Messaging types
- `AnalyticsAPI` - Analytics data

**Enums:**
- `ApplicationStatus` - Application states
- `NotificationType` - Notification categories

**Constants:**
- `API_ENDPOINTS` - Shared endpoint definitions
- `ERROR_MESSAGES` - Standard error messages

### Step 1.3: Update Type Imports

**Before (Current):**
```typescript
// In smart83-enhanced/server/routers.ts
interface Job {
  id: string;
  title: string;
  company: string;
  salary: { min: number; max: number };
  // ... more fields
}
```

**After (With Shared Types):**
```typescript
// In smart83-enhanced/server/routers.ts
import { JobModel } from '@smart83/shared-types';

// Use JobModel directly
type Job = JobModel;
```

### Step 1.4: Update Database Schema

**Current smart83-enhanced schema:**
```typescript
// drizzle/schema.ts
export const jobs = mysqlTable('jobs', {
  id: varchar('id', { length: 255 }).primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  company: varchar('company', { length: 255 }).notNull(),
  salaryMin: int('salary_min'),
  salaryMax: int('salary_max'),
  // ...
});
```

**Should align with JobModel:**
```typescript
// JobModel expects:
{
  id: string;
  title: string;
  company: string;
  salary: {
    min: number;
    max: number;
    currency: string;
  };
  location: {
    city: string;
    province: string;
  };
  // ...
}
```

**Action:** Update schema to match JobModel structure

---

## Phase 2: Align with smart83-frontend

### Step 2.1: Compare tRPC Endpoints

**smart83-enhanced current endpoints:**
```typescript
appRouter = router({
  auth: { me, logout },
  jobs: { list, search, getById },
  applications: { create, list, update, delete },
  bookmarks: { create, list, delete },
  notifications: { list, create, markAsRead },
  // ...
});
```

**smart83-frontend expected endpoints:**
(Based on shared types and architecture)
```typescript
appRouter = router({
  auth: { me, logout, login },
  jobs: { list, search, getById, bookmark },
  applications: { create, list, update, delete },
  bookmarks: { list, create, delete },
  profiles: { get, update },
  z83: { get, update },
  // ...
});
```

### Step 2.2: Ensure API Contract Compatibility

**Authentication:**
- Both apps use Manus OAuth
- Both return same user structure
- Both use same session cookie

**Jobs:**
- Both return JobModel
- Both support same filters (location, title, salary)
- Both use same pagination (limit, offset)

**Applications:**
- Both return ApplicationModel
- Both support same statuses (applied, rejected, accepted)
- Both use same timestamps

### Step 2.3: Create Shared Database Schema

**Current situation:**
- smart83-enhanced has its own MySQL database
- smart83-frontend has its own MySQL database (or uses smart83-enhanced's)

**Recommended:**
- Both apps point to SAME database
- Same tables, same schema
- Shared DATABASE_URL environment variable

---

## Phase 3: Configure Shared Database

### Step 3.1: Database Connection Strategy

**Option A: Shared Database (Recommended)**

```bash
# .env.production
DATABASE_URL=mysql://user:password@shared-db.example.com:3306/smart83_shared

# Both smart83-frontend and smart83-enhanced use this URL
```

**Benefits:**
- Single source of truth
- Real-time data sync
- Simpler deployment
- Easier to maintain

**Drawbacks:**
- Tight coupling
- Shared database schema management
- Single point of failure

### Step 3.2: Database Schema Unification

**Current smart83-enhanced tables:**
```
- users
- jobs
- applications
- bookmarks
- documents
- messages
- conversations
- analytics
- syncQueue
- featureFlags
- notifications
```

**Ensure all tables exist in shared database:**
```sql
-- Run migrations on shared database
-- All tables must be identical between apps
-- Use same Drizzle migrations
```

### Step 3.3: Environment Variable Configuration

```bash
# smart83-enhanced/.env.production
DATABASE_URL=mysql://user:password@shared-db.example.com:3306/smart83_shared
VITE_API_URL=https://api.smart83.com
OAUTH_SERVER_URL=https://auth.manus.im

# smart83-frontend/.env.production
DATABASE_URL=mysql://user:password@shared-db.example.com:3306/smart83_shared
VITE_API_URL=https://api.smart83.com
OAUTH_SERVER_URL=https://auth.manus.im
```

---

## Phase 4: Implementation Checklist

### 4.1 smart83-shared-types Integration

- [ ] Add `@smart83/shared-types` to package.json
- [ ] Run `pnpm install`
- [ ] Update imports in `server/routers.ts`
- [ ] Update imports in `drizzle/schema.ts`
- [ ] Update imports in `client/src/types/`
- [ ] Remove duplicate type definitions
- [ ] Run TypeScript compiler: `pnpm tsc --noEmit`
- [ ] Run tests: `pnpm test`
- [ ] Verify no breaking changes

### 4.2 API Contract Alignment

- [ ] Compare tRPC endpoints with smart83-frontend
- [ ] Ensure same request/response formats
- [ ] Verify error handling matches
- [ ] Test authentication flow
- [ ] Test job listing endpoints
- [ ] Test application endpoints
- [ ] Test bookmark endpoints

### 4.3 Shared Database Configuration

- [ ] Create shared MySQL database
- [ ] Set DATABASE_URL environment variable
- [ ] Run Drizzle migrations on shared database
- [ ] Verify both apps can connect
- [ ] Test data persistence
- [ ] Test cross-app data access
- [ ] Set up database backups

### 4.4 Cross-Repository Testing

- [ ] Test smart83-enhanced with shared types
- [ ] Test smart83-enhanced with shared database
- [ ] Test smart83-frontend compatibility (when available)
- [ ] Test mobile app compatibility
- [ ] Test data consistency
- [ ] Test concurrent access
- [ ] Performance testing

---

## Phase 5: Migration Path

### Step 5.1: Backup Current Data

```bash
# Export current smart83-enhanced database
mysqldump -u user -p smart83_enhanced > backup.sql
```

### Step 5.2: Migrate to Shared Database

```bash
# 1. Create shared database
mysql -u user -p -e "CREATE DATABASE smart83_shared;"

# 2. Restore schema
mysql -u user -p smart83_shared < schema.sql

# 3. Migrate data (if needed)
# - Export from smart83_enhanced
# - Transform to shared schema
# - Import to smart83_shared

# 4. Update DATABASE_URL in .env
DATABASE_URL=mysql://user:password@shared-db:3306/smart83_shared

# 5. Restart services
pnpm restart
```

### Step 5.3: Verify Migration

```bash
# Test endpoints
curl http://localhost:3000/api/trpc/jobs.list

# Check database
mysql -u user -p smart83_shared -e "SELECT COUNT(*) FROM jobs;"

# Run tests
pnpm test
```

---

## Phase 6: Documentation

### 6.1 Update README

```markdown
# Smart83 Enhanced

Part of the Smart83 Ecosystem

## Architecture

- Uses `@smart83/shared-types` for type definitions
- Connects to shared MySQL database
- Compatible with smart83-frontend and Smart83 mobile

## Setup

1. Install dependencies: `pnpm install`
2. Set DATABASE_URL to shared database
3. Run migrations: `pnpm drizzle-kit generate`
4. Start dev server: `pnpm dev`

## Integration Points

- Shared types: `@smart83/shared-types`
- Shared database: `smart83_shared`
- API compatibility: tRPC endpoints match smart83-frontend
```

### 6.2 Create Integration Diagram

```
┌─────────────────────────────────────────┐
│   @smart83/shared-types (npm package)   │
│   - JobModel, UserModel, etc.           │
└──────────────┬──────────────────────────┘
               │
    ┌──────────┴──────────┐
    │                     │
    ▼                     ▼
┌─────────────┐    ┌──────────────┐
│ smart83-    │    │ smart83-     │
│ enhanced    │    │ frontend     │
│ (Web)       │    │ (Web)        │
└──────┬──────┘    └──────┬───────┘
       │                  │
       └──────────┬───────┘
                  │
                  ▼
          ┌──────────────────┐
          │  smart83_shared  │
          │  MySQL Database  │
          └──────────────────┘
```

---

## Timeline

| Phase | Task | Duration | Status |
|-------|------|----------|--------|
| 1 | Integrate shared-types | 2-3 hours | Ready |
| 2 | Align API contracts | 4-6 hours | Ready |
| 3 | Configure shared DB | 2-3 hours | Ready |
| 4 | Testing | 4-6 hours | Pending |
| 5 | Migration | 2-3 hours | Pending |
| 6 | Documentation | 2 hours | Pending |
| **Total** | | **16-23 hours** | |

---

## Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Type conflicts | High | Comprehensive testing before merge |
| Data loss | Critical | Full backups before migration |
| API incompatibility | High | Endpoint testing matrix |
| Database downtime | High | Blue-green deployment strategy |
| Performance degradation | Medium | Load testing with shared DB |

---

## Next Steps

1. **Immediate:** Install @smart83/shared-types and update imports
2. **Short-term:** Align API contracts with smart83-frontend
3. **Medium-term:** Set up shared database and migrate data
4. **Long-term:** Test with mobile app and optimize performance

Ready to proceed? Let me know which phase you'd like to start with!
