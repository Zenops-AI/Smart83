# Deployment Runbook

## Overview

This runbook provides step-by-step instructions for deploying smart83-enhanced to production.

---

## Pre-Deployment Checklist

### Code Quality
- [ ] All 49 tests passing
- [ ] TypeScript compilation clean (0 errors)
- [ ] Code review completed and approved
- [ ] No console.log statements in production code
- [ ] No hardcoded secrets or credentials
- [ ] All dependencies up to date

### Security
- [ ] Security audit completed
- [ ] HTTPS configured
- [ ] CORS configured
- [ ] Rate limiting configured
- [ ] Input validation implemented
- [ ] Secrets management configured
- [ ] Database SSL enabled

### Database
- [ ] Schema migrations tested
- [ ] Backup tested and verified
- [ ] Rollback procedure tested
- [ ] Connection string verified
- [ ] Database user permissions verified
- [ ] Indexes created

### Infrastructure
- [ ] Server capacity verified
- [ ] Memory requirements met
- [ ] Disk space available
- [ ] Network connectivity verified
- [ ] DNS records configured
- [ ] SSL certificates valid

### Monitoring
- [ ] Logging configured
- [ ] Error tracking configured
- [ ] Performance monitoring configured
- [ ] Health checks configured
- [ ] Alerting configured
- [ ] Dashboard created

---

## Deployment Steps

### Phase 1: Pre-Deployment (1 hour)

#### Step 1.1: Create Pre-Deployment Checkpoint
```bash
# Create a checkpoint before deployment
# This allows rollback if needed
# See webdev_save_checkpoint in Management UI
```

#### Step 1.2: Backup Production Database
```bash
# Backup current database
mysqldump -u smart83_user -p smart83_db > /backups/smart83_pre_deploy_$(date +%Y%m%d_%H%M%S).sql

# Verify backup
mysql -u smart83_user -p < /backups/smart83_pre_deploy_*.sql --dry-run
```

#### Step 1.3: Notify Team
```
Send notification to team:
- Deployment start time
- Expected duration (1-2 hours)
- Rollback plan
- Contact information for issues
```

#### Step 1.4: Enable Maintenance Mode
```bash
# Optional: Show maintenance page to users
# Create /public/maintenance.html
# Redirect traffic to maintenance page
```

### Phase 2: Database Migration (30 minutes)

#### Step 2.1: Review Pending Migrations
```bash
# Check for pending migrations
cd /home/ubuntu/smart83-enhanced
ls -la drizzle/migrations/

# Review migration SQL
cat drizzle/migrations/0005_*.sql
```

#### Step 2.2: Apply Migrations
```bash
# Apply migrations to production database
# Use webdev_execute_sql or mysql client
mysql -u smart83_user -p smart83_db < drizzle/migrations/0005_*.sql

# Verify migrations applied
mysql -u smart83_user -p smart83_db -e "SHOW TABLES;"
```

#### Step 2.3: Verify Database Integrity
```sql
-- Check for errors
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM jobs;
SELECT COUNT(*) FROM applications;

-- Verify indexes
SHOW INDEX FROM jobs;

-- Check for orphaned records
SELECT COUNT(*) FROM applications WHERE jobId NOT IN (SELECT id FROM jobs);
```

### Phase 3: Application Deployment (30 minutes)

#### Step 3.1: Build Application
```bash
cd /home/ubuntu/smart83-enhanced
pnpm install
pnpm build
```

#### Step 3.2: Run Pre-Deployment Tests
```bash
# Run full test suite
pnpm test

# Expected: All 49 tests pass
```

#### Step 3.3: Deploy to Production
```bash
# Using Manus Hosting:
# 1. Click "Publish" button in Management UI
# 2. Wait for deployment to complete
# 3. Verify deployment status

# Expected: Deployment completes in 2-5 minutes
```

#### Step 3.4: Verify Deployment
```bash
# Check application is running
curl https://smart83enh-gfbtlvde.manus.space/health

# Expected response:
# {"status":"ok","timestamp":"2026-05-02T..."}
```

### Phase 4: Smoke Tests (30 minutes)

#### Step 4.1: Test Core Functionality
```bash
# Test authentication
curl -X POST https://smart83enh-gfbtlvde.manus.space/api/oauth/callback

# Test job search
curl https://smart83enh-gfbtlvde.manus.space/api/trpc/jobs.search?input={"query":"developer"}

# Test user profile
curl https://smart83enh-gfbtlvde.manus.space/api/trpc/auth.me

# Expected: All requests succeed with 200 status
```

#### Step 4.2: Check Error Logs
```bash
# Monitor error logs for issues
tail -f /var/log/smart83-enhanced/error.log

# Expected: No critical errors
```

#### Step 4.3: Verify Database Connectivity
```bash
# Test database connection
curl https://smart83enh-gfbtlvde.manus.space/health/detailed

# Expected response:
# {
#   "status": "ok",
#   "checks": {
#     "database": "ok",
#     "memory": "ok"
#   }
# }
```

#### Step 4.4: Check Monitoring Dashboards
```
1. Open monitoring dashboard
2. Verify metrics are being collected
3. Check for any alerts
4. Verify error rate is < 1%
```

### Phase 5: Post-Deployment (30 minutes)

#### Step 5.1: Disable Maintenance Mode
```bash
# Remove maintenance page
# Restore normal traffic routing
```

#### Step 5.2: Verify User Traffic
```bash
# Monitor active users
# Check for increased error rate
# Verify response times are acceptable
```

#### Step 5.3: Document Deployment
```
Create deployment record:
- Deployment date/time
- Version deployed
- Changes included
- Database migrations applied
- Any issues encountered
- Resolution steps taken
```

#### Step 5.4: Notify Stakeholders
```
Send notification:
- Deployment completed successfully
- All systems operational
- No issues encountered
- Performance metrics normal
```

---

## Rollback Procedure

If deployment fails or critical issues arise:

### Step 1: Assess Situation
```
1. Determine severity
2. Check error logs
3. Verify database integrity
4. Assess user impact
```

### Step 2: Decision to Rollback
```
Rollback if:
- Error rate > 5%
- Database corruption detected
- Critical functionality broken
- Performance degraded significantly
```

### Step 3: Execute Rollback
```bash
# Option 1: Rollback to previous checkpoint
# In Management UI:
# 1. Go to Version History
# 2. Select previous checkpoint
# 3. Click "Rollback"
# 4. Confirm rollback

# Option 2: Restore from database backup
mysql -u smart83_user -p smart83_db < /backups/smart83_pre_deploy_*.sql

# Option 3: Manual rollback
# 1. Stop application
# 2. Restore previous code version
# 3. Restore previous database
# 4. Restart application
```

### Step 4: Verify Rollback
```bash
# Verify application is running
curl https://smart83enh-gfbtlvde.manus.space/health

# Check error logs
tail -f /var/log/smart83-enhanced/error.log

# Verify database integrity
mysql -u smart83_user -p smart83_db -e "SELECT COUNT(*) FROM users;"
```

### Step 5: Investigate Root Cause
```
1. Review deployment logs
2. Check for configuration issues
3. Verify database migrations
4. Review code changes
5. Check external service connectivity
```

### Step 6: Fix and Redeploy
```
1. Fix identified issues
2. Run full test suite
3. Create new checkpoint
4. Deploy again
```

---

## Monitoring During Deployment

### Key Metrics to Watch

```
1. Error Rate
   - Should remain < 1%
   - Alert if > 5%

2. Response Time
   - P95 should be < 1 second
   - Alert if > 5 seconds

3. Database Connections
   - Should be < 80% of pool
   - Alert if > 90%

4. Memory Usage
   - Should be < 70%
   - Alert if > 85%

5. CPU Usage
   - Should be < 60%
   - Alert if > 80%
```

### Monitoring Commands

```bash
# Watch error rate
watch 'tail -100 /var/log/smart83-enhanced/error.log | grep -c ERROR'

# Watch response times
tail -f /var/log/smart83-enhanced/combined.log | grep "duration"

# Watch database connections
mysql -u smart83_user -p -e "SHOW PROCESSLIST;" | wc -l

# Watch system resources
watch -n 1 'free -h && df -h'
```

---

## Common Issues & Solutions

### Issue: Database Connection Timeout

**Symptoms:**
- Requests timeout
- "Connection refused" errors
- Database queries fail

**Solution:**
```bash
1. Verify database is running
2. Check network connectivity
3. Verify credentials
4. Check connection pool size
5. Increase pool size if needed
```

### Issue: High Memory Usage

**Symptoms:**
- Server becomes slow
- Out of memory errors
- Application crashes

**Solution:**
```bash
1. Check for memory leaks
2. Review recent code changes
3. Increase server memory
4. Restart application
5. Monitor for recurrence
```

### Issue: High Error Rate

**Symptoms:**
- Errors in logs
- Failed requests
- User complaints

**Solution:**
```bash
1. Review error logs
2. Check recent deployments
3. Verify database connectivity
4. Check external services
5. Rollback if necessary
```

### Issue: Slow Response Times

**Symptoms:**
- Requests take > 5 seconds
- Timeouts
- User complaints

**Solution:**
```bash
1. Check database query performance
2. Review slow query log
3. Add indexes if needed
4. Check server resources
5. Consider caching
```

---

## Post-Deployment Review

### 24 Hours After Deployment

- [ ] Error rate stable and low
- [ ] Response times acceptable
- [ ] No user complaints
- [ ] Database backups working
- [ ] Monitoring data collected
- [ ] No memory leaks detected

### 7 Days After Deployment

- [ ] All metrics stable
- [ ] No recurring issues
- [ ] User adoption good
- [ ] Performance acceptable
- [ ] Backups verified

### 30 Days After Deployment

- [ ] Full stability achieved
- [ ] Performance optimized
- [ ] Documentation updated
- [ ] Lessons learned documented
- [ ] Next improvements planned

---

## Contacts & Escalation

### On-Call Support
- Primary: [Name] - [Phone/Email]
- Secondary: [Name] - [Phone/Email]
- Manager: [Name] - [Phone/Email]

### External Contacts
- Database Provider: [Contact Info]
- Hosting Provider: [Contact Info]
- Security Team: [Contact Info]

### Escalation Path
1. Try to resolve locally
2. Contact on-call engineer
3. Contact engineering manager
4. Contact VP of Engineering
5. Contact CTO

---

## References

- [Production Hardening Guide](./PRODUCTION_HARDENING.md)
- [Shared Database Setup](./SHARED_DATABASE_SETUP.md)
- [API Contract Alignment](./API_CONTRACT_ALIGNMENT.md)
- [Cross-Repository Testing](./CROSS_REPO_TESTING.md)
