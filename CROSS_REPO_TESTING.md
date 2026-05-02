# Cross-Repository Compatibility Testing Guide

## Overview

This guide provides a comprehensive testing strategy to verify that smart83-enhanced, smart83-frontend, and Smart83 mobile applications work correctly when sharing a database and using aligned tRPC endpoints.

---

## Test Categories

### 1. Data Consistency Tests

#### Test 1.1: User Data Consistency
**Objective:** Verify that user data written by one app can be read by another.

```typescript
// Test Flow:
// 1. smart83-enhanced creates a user
// 2. smart83-frontend reads the same user
// 3. Verify all fields match

Test: User Creation and Retrieval
- Create user in smart83-enhanced
- Retrieve user from smart83-frontend
- Assert: All fields match (id, email, name, role, createdAt)
- Assert: Timestamps are consistent (UTC)
```

#### Test 1.2: Job Data Consistency
**Objective:** Verify job listings are consistent across apps.

```typescript
Test: Job Creation and Search
- Create job in smart83-enhanced
- Search for job in smart83-frontend
- Assert: Job appears in search results
- Assert: All fields match (title, company, location, salary, etc.)
```

#### Test 1.3: Application Status Consistency
**Objective:** Verify application status updates are visible across apps.

```typescript
Test: Application Status Update
- Create application in smart83-enhanced
- Update status in smart83-frontend
- Retrieve application in smart83-enhanced
- Assert: Status change is visible
- Assert: Updated timestamp reflects change
```

#### Test 1.4: Bookmark Synchronization
**Objective:** Verify bookmarks are synced across apps.

```typescript
Test: Bookmark Creation and Retrieval
- Create bookmark in smart83-enhanced
- List bookmarks in smart83-frontend
- Assert: Bookmark appears in list
- Delete bookmark in smart83-frontend
- Assert: Bookmark is gone in smart83-enhanced
```

### 2. API Contract Tests

#### Test 2.1: Endpoint Availability
**Objective:** Verify all expected endpoints exist and respond correctly.

```typescript
Test: Required Endpoints Exist
- Verify auth.me endpoint exists
- Verify jobs.list endpoint exists
- Verify jobs.search endpoint exists
- Verify applications.create endpoint exists
- Verify bookmarks.list endpoint exists
- Verify profiles.get endpoint exists
```

#### Test 2.2: Response Format Consistency
**Objective:** Verify responses follow the same format across apps.

```typescript
Test: Response Format
- Call jobs.list from smart83-enhanced
- Call jobs.list from smart83-frontend
- Assert: Both return array of jobs
- Assert: Each job has same fields
- Assert: Field types match (string, number, date, etc.)
```

#### Test 2.3: Error Handling Consistency
**Objective:** Verify errors are handled consistently.

```typescript
Test: Error Responses
- Call endpoint with invalid input
- Assert: Error code is standardized
- Assert: Error message is clear
- Assert: Error includes timestamp
```

### 3. Authentication & Authorization Tests

#### Test 3.1: Session Consistency
**Objective:** Verify authentication works across apps.

```typescript
Test: Login and Session
- Login in smart83-enhanced
- Verify session cookie is set
- Make request to smart83-frontend
- Assert: Session is recognized
- Assert: User context is available
```

#### Test 3.2: Role-Based Access Control
**Objective:** Verify admin endpoints are protected.

```typescript
Test: Admin Endpoint Protection
- Login as regular user
- Attempt to call scraper.ingestJobs
- Assert: Request is rejected (FORBIDDEN)
- Login as admin
- Call scraper.ingestJobs
- Assert: Request succeeds
```

#### Test 3.3: Token Expiration
**Objective:** Verify expired tokens are rejected.

```typescript
Test: Token Expiration
- Login and get token
- Wait for token to expire
- Attempt to make request
- Assert: Request is rejected (UNAUTHORIZED)
```

### 4. Performance Tests

#### Test 4.1: Query Performance
**Objective:** Verify queries perform well with shared database.

```typescript
Test: Query Performance
- Measure time to fetch 100 jobs
- Assert: Response time < 500ms
- Measure time to search jobs
- Assert: Response time < 1000ms
```

#### Test 4.2: Concurrent Access
**Objective:** Verify multiple apps can access database simultaneously.

```typescript
Test: Concurrent Requests
- Send 10 concurrent requests from smart83-enhanced
- Send 10 concurrent requests from smart83-frontend
- Assert: All requests succeed
- Assert: No deadlocks or timeouts
```

#### Test 4.3: Connection Pool
**Objective:** Verify connection pooling works correctly.

```typescript
Test: Connection Pool
- Monitor active connections
- Send burst of requests
- Assert: Connection pool doesn't exceed limit
- Assert: Requests are queued properly
```

### 5. Data Integrity Tests

#### Test 5.1: Foreign Key Constraints
**Objective:** Verify referential integrity is maintained.

```typescript
Test: Foreign Key Constraints
- Create application referencing non-existent job
- Assert: Request fails with constraint error
- Create application with valid job ID
- Assert: Request succeeds
```

#### Test 5.2: Unique Constraints
**Objective:** Verify unique constraints are enforced.

```typescript
Test: Unique Constraints
- Create user with email "test@example.com"
- Attempt to create another user with same email
- Assert: Request fails with unique constraint error
```

#### Test 5.3: Data Validation
**Objective:** Verify data is validated before insertion.

```typescript
Test: Data Validation
- Attempt to create job with missing required fields
- Assert: Request fails with validation error
- Create job with all required fields
- Assert: Request succeeds
```

### 6. Schema Consistency Tests

#### Test 6.1: Table Existence
**Objective:** Verify all required tables exist.

```typescript
Test: Required Tables
- Query INFORMATION_SCHEMA.TABLES
- Assert: users table exists
- Assert: jobs table exists
- Assert: applications table exists
- Assert: bookmarks table exists
- Assert: profiles table exists
```

#### Test 6.2: Column Existence
**Objective:** Verify all required columns exist.

```typescript
Test: Required Columns
- Query INFORMATION_SCHEMA.COLUMNS
- Assert: users.id exists
- Assert: users.email exists
- Assert: jobs.title exists
- Assert: jobs.company exists
```

#### Test 6.3: Column Types
**Objective:** Verify column types are correct.

```typescript
Test: Column Types
- Assert: users.id is INT
- Assert: users.email is VARCHAR
- Assert: jobs.salary_min is DECIMAL
- Assert: jobs.created_at is TIMESTAMP
```

---

## Test Execution Plan

### Phase 1: Unit Tests (Local)
**Duration:** 1-2 hours
**Scope:** Test individual endpoints in isolation

```bash
cd /home/ubuntu/smart83-enhanced
pnpm test
# Expected: All 49 tests pass
```

### Phase 2: Integration Tests (Shared Database)
**Duration:** 2-3 hours
**Scope:** Test endpoints with shared database

```bash
# Configure shared DATABASE_URL
export DATABASE_URL=mysql://user:pass@shared-db:3306/smart83_db

# Run tests
pnpm test
# Expected: All tests pass with shared database
```

### Phase 3: Cross-App Tests (smart83-enhanced + smart83-frontend)
**Duration:** 3-4 hours
**Scope:** Test data consistency between apps

```bash
# Start smart83-enhanced
cd /home/ubuntu/smart83-enhanced
pnpm dev

# In another terminal, start smart83-frontend
cd /home/ubuntu/smart83-frontend
pnpm dev

# Run cross-app tests
pnpm test:cross-repo
```

### Phase 4: Load Tests
**Duration:** 1-2 hours
**Scope:** Test performance under load

```bash
# Run load tests
pnpm test:load

# Expected:
# - 100 concurrent users
# - Response time < 500ms
# - No errors
```

### Phase 5: End-to-End Tests
**Duration:** 2-3 hours
**Scope:** Test complete user workflows

```bash
# Run E2E tests
pnpm test:e2e

# Test workflows:
# 1. User signup → login → search jobs → apply
# 2. User login → bookmark job → view bookmarks → unbookmark
# 3. Admin login → ingest jobs → view scraper status
```

---

## Test Environment Setup

### Database Setup
```bash
# Create shared database
mysql -u root -p << EOF
CREATE DATABASE smart83_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'smart83_user'@'%' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON smart83_db.* TO 'smart83_user'@'%';
FLUSH PRIVILEGES;
EOF

# Apply schema
cd /home/ubuntu/smart83-enhanced
pnpm drizzle-kit generate
# Apply generated SQL to database
```

### Environment Variables
```bash
# .env.test
DATABASE_URL=mysql://smart83_user:secure_password@localhost:3306/smart83_db
NODE_ENV=test
DEBUG=*
```

### Test Data Seeding
```bash
# Seed test data
pnpm seed:test

# Creates:
# - 10 test users
# - 100 test jobs
# - 50 test applications
# - 30 test bookmarks
```

---

## Success Criteria

### Data Consistency
- ✅ User data written by app A is readable by app B
- ✅ Job listings are identical across apps
- ✅ Application status updates are visible immediately
- ✅ Bookmarks sync correctly across apps

### API Contracts
- ✅ All required endpoints exist
- ✅ Response formats are consistent
- ✅ Error handling is standardized
- ✅ Pagination works correctly

### Authentication
- ✅ Sessions work across apps
- ✅ Admin endpoints are protected
- ✅ Token expiration is enforced
- ✅ Role-based access control works

### Performance
- ✅ Query response time < 500ms
- ✅ Search response time < 1000ms
- ✅ Concurrent requests succeed
- ✅ Connection pool doesn't deadlock

### Data Integrity
- ✅ Foreign key constraints are enforced
- ✅ Unique constraints are enforced
- ✅ Data validation works
- ✅ No orphaned records

### Schema
- ✅ All required tables exist
- ✅ All required columns exist
- ✅ Column types are correct
- ✅ Indexes are present

---

## Troubleshooting

### Test Failures

**Issue:** "Table doesn't exist"
```
Solution:
1. Verify DATABASE_URL is correct
2. Run migrations: pnpm drizzle-kit generate
3. Apply SQL to database
```

**Issue:** "Connection refused"
```
Solution:
1. Verify database server is running
2. Check firewall allows port 3306
3. Verify credentials in DATABASE_URL
```

**Issue:** "Deadlock found"
```
Solution:
1. Increase connection pool size
2. Add transaction timeouts
3. Review query order
```

**Issue:** "Data inconsistency"
```
Solution:
1. Check both apps use same DATABASE_URL
2. Verify schema is identical
3. Check for race conditions in tests
```

---

## Reporting

### Test Report Template
```markdown
# Cross-Repository Compatibility Test Report

**Date:** 2026-05-02
**Environment:** Shared Database
**Duration:** 6 hours

## Summary
- Total Tests: 150
- Passed: 150
- Failed: 0
- Skipped: 0

## Results by Category
- Data Consistency: ✅ 30/30 passed
- API Contracts: ✅ 25/25 passed
- Authentication: ✅ 20/20 passed
- Performance: ✅ 15/15 passed
- Data Integrity: ✅ 20/20 passed
- Schema: ✅ 20/20 passed

## Performance Metrics
- Average query time: 250ms
- P95 response time: 450ms
- P99 response time: 600ms
- Concurrent users: 100
- Throughput: 1000 req/sec

## Issues Found
- None

## Recommendations
- Monitor performance in production
- Set up alerting for slow queries
- Plan for database scaling at 10k users
```

---

## Next Steps

1. **Immediate:** Set up test environment and run Phase 1 tests
2. **Short-term:** Run Phase 2-3 tests with shared database
3. **Medium-term:** Run Phase 4-5 load and E2E tests
4. **Long-term:** Set up continuous testing in CI/CD pipeline

---

## References

- [Testing Best Practices](https://vitest.dev/)
- [Database Testing](https://www.mysql.com/)
- [Performance Testing](https://k6.io/)
