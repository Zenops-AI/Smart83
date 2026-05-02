# Production Hardening Guide

## Overview

This guide covers security hardening, rate limiting, monitoring, and deployment preparation for smart83-enhanced in production.

---

## 1. Security Hardening

### 1.1 Environment Variables & Secrets

**Current Implementation:**
- JWT_SECRET for session signing
- OAUTH_SERVER_URL for OAuth provider
- DATABASE_URL for database connection
- API keys for external services

**Hardening Steps:**

```bash
# 1. Use strong secrets (minimum 32 characters)
JWT_SECRET=$(openssl rand -base64 32)
DB_PASSWORD=$(openssl rand -base64 32)

# 2. Never commit .env files
echo ".env" >> .gitignore
echo ".env.local" >> .gitignore

# 3. Use environment variable management
# - Manus Secrets Manager (built-in)
# - AWS Secrets Manager
# - HashiCorp Vault

# 4. Rotate secrets regularly
# - JWT_SECRET: every 90 days
# - Database password: every 90 days
# - API keys: every 180 days
```

### 1.2 HTTPS & TLS

**Configuration:**

```typescript
// server/_core/server.ts
import https from 'https';
import fs from 'fs';

// In production, use managed TLS (Manus handles this)
// For self-hosted, configure:
const httpsOptions = {
  key: fs.readFileSync('/path/to/private-key.pem'),
  cert: fs.readFileSync('/path/to/certificate.pem'),
};

// Enforce HTTPS
app.use((req, res, next) => {
  if (req.header('x-forwarded-proto') !== 'https') {
    res.redirect(301, `https://${req.header('host')}${req.url}`);
  }
  next();
});

// Set security headers
app.use((req, res, next) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});
```

### 1.3 CORS Configuration

```typescript
// server/_core/server.ts
import cors from 'cors';

// Restrict CORS to known origins
const allowedOrigins = [
  'https://smart83enh-gfbtlvde.manus.space',
  'https://smart83-frontend.manus.space',
  'https://yourdomain.com',
];

app.use(cors({
  origin: (origin, callback) => {
    if (allowedOrigins.includes(origin) || !origin) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
```

### 1.4 Input Validation & Sanitization

```typescript
// server/utils/validation.ts
import { z } from 'zod';
import DOMPurify from 'isomorphic-dompurify';

// Define strict schemas
export const jobSearchSchema = z.object({
  query: z.string().min(1).max(100),
  location: z.string().max(100).optional(),
  remote: z.boolean().optional(),
  page: z.number().min(1).max(1000),
  limit: z.number().min(1).max(100),
});

// Sanitize user input
export function sanitizeInput(input: string): string {
  return DOMPurify.sanitize(input, { 
    ALLOWED_TAGS: [],
    ALLOWED_ATTR: [],
  });
}

// Use in procedures
export const jobSearchProcedure = publicProcedure
  .input(jobSearchSchema)
  .query(async ({ input }) => {
    const sanitized = {
      query: sanitizeInput(input.query),
      location: input.location ? sanitizeInput(input.location) : undefined,
    };
    // Process sanitized input
  });
```

### 1.5 SQL Injection Prevention

**Already Protected By:**
- Drizzle ORM uses parameterized queries
- No raw SQL in application code
- Type-safe database operations

**Verification:**
```typescript
// ✅ Safe - uses parameterized queries
const jobs = await db.query.jobs.findMany({
  where: eq(jobs.title, userInput),
});

// ❌ Unsafe - never do this
const jobs = await db.query.jobs.findMany({
  where: sql`title = ${userInput}`, // Vulnerable!
});
```

### 1.6 Authentication Security

```typescript
// server/_core/auth.ts
import { hash, verify } from 'argon2';

// Hash passwords with Argon2
export async function hashPassword(password: string): Promise<string> {
  return hash(password, {
    type: 2,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });
}

// Verify passwords
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return verify(hash, password);
}

// Session configuration
export const sessionConfig = {
  name: 'app_session_id',
  secret: process.env.JWT_SECRET!,
  cookie: {
    secure: true, // HTTPS only
    httpOnly: true, // No JavaScript access
    sameSite: 'strict', // CSRF protection
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
};
```

### 1.7 Rate Limiting

```typescript
// server/middleware/rateLimit.ts
import rateLimit from 'express-rate-limit';

// Global rate limiter
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Auth rate limiter (stricter)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // 5 attempts
  skipSuccessfulRequests: true,
  message: 'Too many login attempts, please try again later.',
});

// API rate limiter (per user)
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute
  keyGenerator: (req) => req.user?.id || req.ip,
});

// Apply to server
app.use(globalLimiter);
app.post('/api/oauth/callback', authLimiter);
app.use('/api/trpc', apiLimiter);
```

---

## 2. Monitoring & Logging

### 2.1 Structured Logging

```typescript
// server/utils/logger.ts
import winston from 'winston';

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json(),
  ),
  defaultMeta: { service: 'smart83-enhanced' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

// Add console transport in development
if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple(),
    })
  );
}

// Usage in code
logger.info('Job search initiated', {
  userId: ctx.user.id,
  query: input.query,
  timestamp: new Date(),
});

logger.error('Database connection failed', {
  error: err.message,
  stack: err.stack,
});
```

### 2.2 Performance Monitoring

```typescript
// server/middleware/monitoring.ts
import { performance } from 'perf_hooks';

export function monitoringMiddleware(req, res, next) {
  const start = performance.now();
  
  res.on('finish', () => {
    const duration = performance.now() - start;
    
    logger.info('Request completed', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration.toFixed(2)}ms`,
      userId: req.user?.id,
    });
    
    // Alert on slow requests
    if (duration > 1000) {
      logger.warn('Slow request detected', {
        method: req.method,
        path: req.path,
        duration: `${duration.toFixed(2)}ms`,
      });
    }
  });
  
  next();
}

app.use(monitoringMiddleware);
```

### 2.3 Error Tracking

```typescript
// server/middleware/errorTracking.ts
import * as Sentry from "@sentry/node";

// Initialize Sentry
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
});

// Capture errors
app.use(Sentry.Handlers.errorHandler());

// Custom error handler
app.use((err, req, res, next) => {
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });
  
  Sentry.captureException(err);
  
  res.status(500).json({
    error: 'Internal server error',
    requestId: req.id,
  });
});
```

### 2.4 Health Checks

```typescript
// server/routes/health.ts
export async function setupHealthChecks(app) {
  // Basic health check
  app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date() });
  });
  
  // Detailed health check
  app.get('/health/detailed', async (req, res) => {
    const health = {
      status: 'ok',
      timestamp: new Date(),
      checks: {
        database: 'unknown',
        cache: 'unknown',
        memory: 'ok',
      },
    };
    
    // Check database
    try {
      await db.query.users.findFirst();
      health.checks.database = 'ok';
    } catch (err) {
      health.checks.database = 'error';
      health.status = 'degraded';
    }
    
    // Check memory usage
    const memUsage = process.memoryUsage();
    if (memUsage.heapUsed / memUsage.heapTotal > 0.9) {
      health.checks.memory = 'warning';
      health.status = 'degraded';
    }
    
    res.json(health);
  });
}
```

---

## 3. Database Security

### 3.1 Connection Security

```bash
# Enable SSL for database connections
DATABASE_URL=mysql://user:pass@host:3306/db?ssl=true&sslMode=REQUIRED

# Verify SSL certificate
DATABASE_URL=mysql://user:pass@host:3306/db?ssl=true&sslMode=VERIFY_IDENTITY&sslCA=/path/to/ca.pem
```

### 3.2 Backup Strategy

```bash
# Daily automated backups
0 2 * * * mysqldump -u user -p$DB_PASSWORD --ssl-mode=REQUIRED smart83_db | gzip > /backups/smart83_$(date +\%Y\%m\%d).sql.gz

# Weekly full backups with retention
0 3 * * 0 mysqldump -u user -p$DB_PASSWORD --ssl-mode=REQUIRED smart83_db | gzip > /backups/smart83_full_$(date +\%Y\%m\%d).sql.gz && find /backups -name "smart83_full_*.sql.gz" -mtime +30 -delete

# Test backup restoration monthly
0 4 1 * * /scripts/test-backup-restore.sh
```

### 3.3 Access Control

```sql
-- Create limited database user for application
CREATE USER 'smart83_app'@'%' IDENTIFIED BY 'strong_password';

-- Grant only necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON smart83_db.* TO 'smart83_app'@'%';

-- Revoke dangerous permissions
REVOKE SUPER, FILE, PROCESS, REPLICATION_SLAVE ON *.* FROM 'smart83_app'@'%';

-- Create read-only user for analytics
CREATE USER 'smart83_analytics'@'%' IDENTIFIED BY 'strong_password';
GRANT SELECT ON smart83_db.* TO 'smart83_analytics'@'%';
```

---

## 4. Deployment Checklist

### Pre-Deployment

- [ ] All tests passing (49/49)
- [ ] TypeScript compilation clean (0 errors)
- [ ] Code review completed
- [ ] Security audit completed
- [ ] Performance testing completed
- [ ] Database migrations tested
- [ ] Backup tested and verified
- [ ] Rollback plan documented
- [ ] Monitoring configured
- [ ] Alerting configured

### Deployment

- [ ] Create pre-deployment checkpoint
- [ ] Backup production database
- [ ] Apply database migrations
- [ ] Deploy application code
- [ ] Run smoke tests
- [ ] Verify monitoring data
- [ ] Check error tracking
- [ ] Monitor performance metrics

### Post-Deployment

- [ ] Verify all endpoints working
- [ ] Check error logs for issues
- [ ] Monitor database performance
- [ ] Verify backups are working
- [ ] Document deployment
- [ ] Notify stakeholders
- [ ] Plan post-deployment review

---

## 5. Incident Response

### Database Connection Failure

```
1. Check database server status
2. Verify network connectivity
3. Check connection pool status
4. Review recent database changes
5. If unrecoverable, trigger failover to replica
6. Notify team and stakeholders
```

### High Memory Usage

```
1. Check for memory leaks
2. Review recent deployments
3. Check for large queries
4. Increase server memory if needed
5. Restart application if necessary
6. Monitor for recurrence
```

### High Error Rate

```
1. Check error logs for patterns
2. Review recent code changes
3. Check database connectivity
4. Check external service availability
5. Rollback if necessary
6. Investigate root cause
```

### DDoS Attack

```
1. Activate rate limiting
2. Enable WAF rules
3. Increase server capacity
4. Redirect traffic through CDN
5. Block malicious IPs
6. Notify security team
```

---

## 6. Monitoring Dashboards

### Key Metrics to Monitor

```
- Request latency (p50, p95, p99)
- Error rate (5xx, 4xx)
- Database query time
- Connection pool usage
- Memory usage
- CPU usage
- Disk usage
- Active users
- Job ingestion rate
- API response times
```

### Alerting Thresholds

```
- Error rate > 1%: Warning
- Error rate > 5%: Critical
- Response time p95 > 1s: Warning
- Response time p95 > 5s: Critical
- Memory usage > 80%: Warning
- Memory usage > 90%: Critical
- Database connection pool > 80%: Warning
- Disk usage > 80%: Warning
```

---

## 7. Security Checklist

- [ ] HTTPS enabled
- [ ] CORS configured
- [ ] Rate limiting enabled
- [ ] Input validation implemented
- [ ] SQL injection prevention verified
- [ ] Authentication secured
- [ ] Session security configured
- [ ] Secrets management implemented
- [ ] Logging configured
- [ ] Error tracking configured
- [ ] Database backups automated
- [ ] Database access controlled
- [ ] Monitoring configured
- [ ] Alerting configured
- [ ] Incident response plan documented

---

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [MySQL Security](https://dev.mysql.com/doc/refman/8.0/en/security.html)
