# Shared Database Configuration Guide

## Overview

This guide explains how to configure smart83-enhanced to use a shared MySQL database with other Smart83 ecosystem applications (smart83-frontend, Smart83 mobile, etc.).

---

## Current Database Setup

**smart83-enhanced** currently uses:
- **Database Type:** MySQL 8.0+
- **Connection:** Via `DATABASE_URL` environment variable
- **ORM:** Drizzle ORM
- **Schema:** Located in `drizzle/schema.ts`

---

## Shared Database Strategy

### Option 1: Single Shared Database (Recommended)
All Smart83 applications connect to the same MySQL database with unified schema.

**Pros:**
- Single source of truth for data
- Real-time data consistency
- Simpler deployment
- Easier backups and recovery

**Cons:**
- Tighter coupling between apps
- Schema changes affect all apps
- Potential performance contention

**Recommended for:** Production environment

### Option 2: Database Per Service
Each application has its own database with data sync via API.

**Pros:**
- Loose coupling
- Independent scaling
- Easier to deploy separately

**Cons:**
- Data consistency challenges
- More complex sync logic
- Higher operational overhead

**Recommended for:** Microservices architecture

### Option 3: Hybrid Approach
Shared read-only replica for analytics, separate databases for writes.

**Pros:**
- Best of both worlds
- Scalable reads
- Isolated writes

**Cons:**
- Most complex setup
- Replication lag issues
- Higher infrastructure cost

---

## Implementation: Single Shared Database

### Step 1: Database Connection Configuration

**Current environment variable:**
```bash
DATABASE_URL=mysql://user:password@host:port/database
```

**For shared database, ensure all apps use the same:**
```bash
# All Smart83 apps should have identical DATABASE_URL
DATABASE_URL=mysql://smart83_user:secure_password@shared-db.example.com:3306/smart83_db
```

### Step 2: Schema Unification

**Current schema location:** `drizzle/schema.ts`

**Tables in smart83-enhanced:**
- users
- jobs
- applications
- bookmarks
- documents
- messages
- conversations
- profiles
- z83Forms
- skills
- notifications
- userAnalyticsSummary
- jobAnalytics
- featureFlags
- syncQueue

**Expected tables from smart83-frontend:**
- users (shared)
- jobs (shared)
- applications (shared)
- bookmarks (shared)
- profiles (shared)

**Merge strategy:**
1. Keep all tables from smart83-enhanced (it's the superset)
2. Add any missing tables from smart83-frontend
3. Ensure field names and types match across apps
4. Use foreign keys for relationships

### Step 3: Migration Strategy

**Phase 1: Backup**
```bash
# Backup current database
mysqldump -u user -p database > backup_$(date +%Y%m%d_%H%M%S).sql
```

**Phase 2: Schema Sync**
```bash
# Generate migrations for any new tables
cd /home/ubuntu/smart83-enhanced
pnpm drizzle-kit generate

# Review generated SQL
cat drizzle/migrations/*.sql

# Apply migrations
# Use webdev_execute_sql or mysql client
```

**Phase 3: Data Validation**
```sql
-- Verify all tables exist
SHOW TABLES;

-- Verify row counts
SELECT TABLE_NAME, TABLE_ROWS FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_SCHEMA = 'smart83_db';

-- Check for data integrity
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM jobs;
SELECT COUNT(*) FROM applications;
```

### Step 4: Connection Pooling

**Drizzle ORM Configuration** (already in place):
```typescript
import { mysql } from 'drizzle-orm/mysql-core';
import { createPool } from 'mysql2/promise';

const pool = createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});
```

**Recommended pool settings for shared database:**
```typescript
{
  connectionLimit: 20,      // Increase for shared access
  waitForConnections: true,
  enableKeepAlive: true,
  keepAliveInitialDelayMs: 0,
  queueLimit: 0,
}
```

### Step 5: Cross-App Access Control

**User Roles in shared database:**
```sql
-- smart83-enhanced uses user.role enum: 'admin' | 'user'
ALTER TABLE users ADD COLUMN IF NOT EXISTS role ENUM('admin', 'user') DEFAULT 'user';

-- Ensure all apps respect role-based access
-- Admin endpoints should check: ctx.user.role === 'admin'
```

**Row-Level Security (Optional):**
```sql
-- Ensure users can only access their own data
-- This is enforced at application level via ctx.user.id checks
```

---

## Environment Variables

**For shared database, configure these in all apps:**

```bash
# Database Connection
DATABASE_URL=mysql://smart83_user:password@shared-db.example.com:3306/smart83_db
DB_HOST=shared-db.example.com
DB_PORT=3306
DB_USER=smart83_user
DB_PASSWORD=secure_password
DB_NAME=smart83_db

# Connection Pool
DB_CONNECTION_LIMIT=20
DB_QUEUE_LIMIT=0

# SSL/TLS (Recommended for production)
DB_SSL=true
DB_SSL_CERT=/path/to/ca.pem
```

---

## Testing Shared Database Access

### Test 1: Connection Test
```bash
# From smart83-enhanced
cd /home/ubuntu/smart83-enhanced
pnpm test

# All tests should pass with shared database
```

### Test 2: Cross-App Data Consistency
```typescript
// Test that data written by smart83-enhanced
// can be read by smart83-frontend

// smart83-enhanced writes:
const job = await db.createJob({
  title: 'Test Job',
  company: 'Test Company',
  // ...
});

// smart83-frontend reads:
const retrievedJob = await db.getJobById(job.id);
expect(retrievedJob.title).toBe('Test Job');
```

### Test 3: Concurrent Access
```typescript
// Test that multiple apps can access database simultaneously
// without deadlocks or data corruption

Promise.all([
  smartEnhancedApp.createApplication(),
  smartFrontendApp.createBookmark(),
  mobileApp.updateProfile(),
]);
```

---

## Monitoring & Maintenance

### Connection Pool Monitoring
```sql
-- Check active connections
SHOW PROCESSLIST;

-- Check connection pool status
SHOW STATUS LIKE 'Threads%';

-- Monitor slow queries
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;
```

### Performance Optimization
```sql
-- Add indexes for common queries
CREATE INDEX idx_jobs_company ON jobs(company);
CREATE INDEX idx_applications_user ON applications(userId);
CREATE INDEX idx_bookmarks_user ON bookmarks(userId);

-- Monitor index usage
SELECT * FROM INFORMATION_SCHEMA.STATISTICS 
WHERE TABLE_SCHEMA = 'smart83_db';
```

### Backup Strategy
```bash
# Daily backups
0 2 * * * mysqldump -u smart83_user -p$DB_PASSWORD smart83_db > /backups/smart83_$(date +\%Y\%m\%d).sql

# Weekly full backups with compression
0 3 * * 0 mysqldump -u smart83_user -p$DB_PASSWORD smart83_db | gzip > /backups/smart83_full_$(date +\%Y\%m\%d).sql.gz
```

---

## Troubleshooting

### Issue: Connection Timeout
```
Error: connect ETIMEDOUT
```

**Solutions:**
1. Check database server is running
2. Verify firewall allows port 3306
3. Check DATABASE_URL is correct
4. Increase connection timeout: `connectTimeout: 30000`

### Issue: Table Not Found
```
Error: Table 'smart83_db.jobs' doesn't exist
```

**Solutions:**
1. Run migrations: `pnpm drizzle-kit generate && apply SQL`
2. Verify schema.ts is correct
3. Check database name in DATABASE_URL

### Issue: Authentication Failed
```
Error: Access denied for user 'smart83_user'@'host'
```

**Solutions:**
1. Verify credentials in DATABASE_URL
2. Check user has correct permissions: `GRANT ALL ON smart83_db.* TO 'smart83_user'@'%';`
3. Verify user can connect from the app's host

### Issue: Deadlocks
```
Error: Deadlock found when trying to get lock
```

**Solutions:**
1. Increase connection pool size
2. Add transaction timeouts
3. Review query order - ensure consistent lock ordering
4. Consider read replicas for read-heavy operations

---

## Rollback Plan

If shared database causes issues:

1. **Stop all apps**
2. **Restore from backup:**
   ```bash
   mysql -u smart83_user -p smart83_db < backup_20260502_120000.sql
   ```
3. **Revert to separate databases:**
   - Each app uses its own DATABASE_URL
   - Sync data via API calls if needed

---

## Next Steps

1. **Immediate:** Configure DATABASE_URL for all apps to point to shared database
2. **Short-term:** Run migrations and verify schema consistency
3. **Medium-term:** Test cross-app data access and consistency
4. **Long-term:** Set up monitoring, backups, and disaster recovery

---

## References

- [Drizzle ORM Documentation](https://orm.drizzle.team/)
- [MySQL Connection Pooling](https://dev.mysql.com/doc/connector-nodejs/en/connector-nodejs-connection-pooling.html)
- [Database Schema Design Best Practices](https://dev.mysql.com/doc/)
