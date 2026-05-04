# Migration Plan: Manus OAuth → JWT/OAuth2 + 3 UIs

## Executive Summary

This document outlines the migration from Manus OAuth to international standard JWT/OAuth2 authentication, implementing 3 distinct UIs (Job Seekers, Employers/Government, Admin), and adding webhook integration for third-party systems.

**Timeline:** 2-3 weeks  
**Risk Level:** HIGH (authentication system change)  
**Rollback Plan:** Checkpoint before each phase

---

## Current State

### Authentication
- ✅ Manus OAuth (proprietary)
- ✅ Session cookies
- ✅ User table with `openId` field

### Users & Roles
- ✅ `role` enum: ["user", "admin"]
- ❌ No "founder", "employer", "government" roles
- ❌ No invitation system

### UIs
- ✅ Job Seeker UI (main)
- ❌ Employer/Government UI (separate)
- ✅ Admin Dashboard (partial)

### Webhooks
- ❌ No webhook system

---

## Target State

### Authentication
- ✅ JWT/OAuth2 (international standard)
- ✅ Email/password login
- ✅ Token-based (no cookies)
- ✅ Refresh token mechanism

### Users & Roles
- ✅ `role` enum: ["user", "admin", "founder", "employer", "government"]
- ✅ Admin invitation system
- ✅ Founder account (ledwabaashley@outlook.com)

### UIs
- ✅ Job Seeker UI (refactored)
- ✅ Employer/Government Unified UI (new)
- ✅ Admin Dashboard (enhanced)

### Webhooks
- ✅ Webhook registration
- ✅ Webhook delivery with retry logic
- ✅ Webhook signature verification
- ✅ Third-party system integration

---

## Migration Phases

### Phase 1: Database Schema Updates (1-2 days)
**Objective:** Add new roles and prepare for JWT auth

**Tasks:**
- [x] Add "founder", "employer", "government" to role enum
- [ ] Add `invitationToken` field to users table
- [ ] Add `invitationExpiry` field to users table
- [ ] Add `webhookSecret` field to users table (for signature verification)
- [ ] Create `webhooks` table for storing webhook endpoints
- [ ] Create `webhookLogs` table for delivery tracking
- [ ] Create `adminInvitations` table for invitation management
- [ ] Generate and apply migrations

**SQL Changes:**
```sql
-- Update role enum
ALTER TABLE users MODIFY COLUMN role enum('user','admin','founder','employer','government') NOT NULL DEFAULT 'user';

-- Add invitation fields
ALTER TABLE users ADD COLUMN invitationToken VARCHAR(255);
ALTER TABLE users ADD COLUMN invitationExpiry TIMESTAMP;
ALTER TABLE users ADD COLUMN webhookSecret VARCHAR(255);

-- Create webhooks table
CREATE TABLE webhooks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  url VARCHAR(2048) NOT NULL,
  events JSON,
  isActive BOOLEAN DEFAULT true,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES users(id)
);

-- Create webhook logs table
CREATE TABLE webhookLogs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  webhookId INT NOT NULL,
  eventType VARCHAR(255),
  payload JSON,
  statusCode INT,
  response TEXT,
  retryCount INT DEFAULT 0,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (webhookId) REFERENCES webhooks(id)
);

-- Create admin invitations table
CREATE TABLE adminInvitations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(320) NOT NULL UNIQUE,
  token VARCHAR(255) NOT NULL UNIQUE,
  invitedBy INT NOT NULL,
  expiresAt TIMESTAMP,
  acceptedAt TIMESTAMP,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (invitedBy) REFERENCES users(id)
);
```

---

### Phase 2: JWT Authentication Service (2-3 days)
**Objective:** Implement JWT auth without breaking existing Manus OAuth

**Tasks:**
- [x] Create `jwtAuthService.ts` with:
  - [x] Password hashing (bcrypt)
  - [x] JWT token generation
  - [x] Token verification
  - [x] User registration
  - [x] User login
  - [x] Token refresh
  - [x] Founder account creation
- [ ] Create `adminInvitationService.ts` with:
  - [ ] Generate invitation token
  - [ ] Send invitation email
  - [ ] Verify invitation token
  - [ ] Accept invitation
  - [ ] Resend invitation
- [ ] Update auth router to support both Manus OAuth and JWT
- [ ] Add JWT middleware to context
- [ ] Update tRPC context to extract JWT from headers

**Code Structure:**
```
server/services/jwtAuthService.ts (created)
server/services/adminInvitationService.ts (new)
server/routers/auth.ts (new)
server/_core/jwtMiddleware.ts (new)
server/_core/context.ts (updated)
```

---

### Phase 3: Admin Invitation System (1-2 days)
**Objective:** Implement secure admin invitation flow

**Tasks:**
- [ ] Create invitation email template
- [ ] Implement invitation endpoint (founder only)
- [ ] Implement invitation acceptance page
- [ ] Create invitation link format: `/admin/invite?token=<token>`
- [ ] Add expiration check (24 hours)
- [ ] Add resend invitation functionality
- [ ] Create admin management interface

**Endpoints:**
```
POST /api/trpc/admin.sendInvitation
  - Requires: founder role
  - Input: { email, role }
  - Output: { success, invitationId }

POST /api/trpc/admin.acceptInvitation
  - Requires: public
  - Input: { token, password, name }
  - Output: { success, user, token }

GET /api/trpc/admin.listInvitations
  - Requires: founder role
  - Output: { invitations }

POST /api/trpc/admin.resendInvitation
  - Requires: founder role
  - Input: { invitationId }
  - Output: { success }
```

---

### Phase 4: Webhook System (2-3 days)
**Objective:** Enable third-party system integration

**Tasks:**
- [ ] Create `webhookService.ts` with:
  - [ ] Webhook registration
  - [ ] Webhook delivery
  - [ ] Signature generation (HMAC-SHA256)
  - [ ] Retry logic (exponential backoff)
  - [ ] Delivery logging
- [ ] Create webhook events:
  - [ ] `job.created`
  - [ ] `job.updated`
  - [ ] `job.deleted`
  - [ ] `application.submitted`
  - [ ] `application.status_changed`
  - [ ] `candidate.profile_updated`
  - [ ] `system.health_check`
- [ ] Create webhook endpoints
- [ ] Create webhook testing interface
- [ ] Create webhook documentation

**Webhook Payload Structure:**
```json
{
  "id": "evt_123456",
  "type": "job.created",
  "timestamp": "2026-05-03T10:00:00Z",
  "data": {
    "jobId": 123,
    "title": "Software Engineer",
    "company": "Acme Corp"
  },
  "signature": "sha256=<hmac>"
}
```

**Endpoints:**
```
POST /api/trpc/webhooks.register
  - Input: { url, events }
  - Output: { webhookId, secret }

PUT /api/trpc/webhooks.update
  - Input: { webhookId, url, events }
  - Output: { success }

DELETE /api/trpc/webhooks.delete
  - Input: { webhookId }
  - Output: { success }

GET /api/trpc/webhooks.list
  - Output: { webhooks }

POST /api/trpc/webhooks.test
  - Input: { webhookId }
  - Output: { success, statusCode, response }

GET /api/trpc/webhooks.logs
  - Input: { webhookId, limit, offset }
  - Output: { logs }
```

---

### Phase 5: 3 UI Architecture (3-4 days)
**Objective:** Create separate UIs for Job Seekers, Employers/Government, and Admins

**Tasks:**
- [ ] Refactor Job Seeker UI
  - [ ] Update login page (JWT instead of Manus OAuth)
  - [ ] Update registration page
  - [ ] Update profile/settings
  - [ ] Add logout functionality

- [ ] Create Employer/Government Unified UI
  - [ ] Job posting form
  - [ ] Applicant management interface
  - [ ] Application tracking
  - [ ] Settings/Configuration page
  - [ ] Webhook configuration panel
  - [ ] Troubleshooting interface
  - [ ] Parallel access to applications and settings

- [ ] Enhance Admin Dashboard
  - [ ] Admin invitation interface
  - [ ] User management
  - [ ] System health monitoring
  - [ ] Webhook management
  - [ ] Audit logs

**UI Routes:**
```
Job Seeker:
  /login
  /register
  /discover
  /applications
  /saved-jobs
  /profile
  /settings

Employer/Government:
  /employer/login
  /employer/register
  /employer/jobs
  /employer/applicants
  /employer/applications
  /employer/settings
  /employer/webhooks
  /employer/troubleshoot

Admin:
  /admin/login
  /admin/dashboard
  /admin/users
  /admin/invitations
  /admin/webhooks
  /admin/logs
```

---

### Phase 6: Testing & Deployment (2-3 days)
**Objective:** Ensure all systems work correctly

**Tasks:**
- [ ] Unit tests for JWT service
- [ ] Unit tests for webhook service
- [ ] Unit tests for invitation system
- [ ] Integration tests for auth flow
- [ ] Integration tests for webhook delivery
- [ ] End-to-end tests for all 3 UIs
- [ ] Load testing
- [ ] Security testing
- [ ] Create deployment checklist
- [ ] Deploy to production
- [ ] Monitor for errors
- [ ] Rollback plan if needed

---

## Risk Mitigation

### High Risks
1. **Authentication system change** → Checkpoint before each phase, test thoroughly
2. **Breaking existing Manus OAuth** → Support both during transition
3. **Data migration** → Backup database before migrations
4. **Third-party integrations** → Webhook signature verification

### Mitigation Strategies
- ✅ Create checkpoint before each phase
- ✅ Run full test suite after each change
- ✅ Support both auth methods during transition
- ✅ Database backup before migrations
- ✅ Gradual rollout (internal testing first)
- ✅ Rollback plan for each phase

---

## Rollback Plan

If issues occur:
1. **Phase 1 (Schema):** Rollback migration, restore database
2. **Phase 2 (JWT):** Disable JWT endpoints, keep Manus OAuth
3. **Phase 3 (Invitations):** Disable invitation system
4. **Phase 4 (Webhooks):** Disable webhook endpoints
5. **Phase 5 (UIs):** Revert to previous UI version
6. **Phase 6 (Deployment):** Use `webdev_rollback_checkpoint`

---

## Success Criteria

- ✅ All 49 tests passing
- ✅ Zero TypeScript errors
- ✅ JWT authentication working
- ✅ Admin invitation system working
- ✅ Webhook delivery working
- ✅ 3 UIs accessible and functional
- ✅ No data loss during migration
- ✅ Performance metrics unchanged
- ✅ Security audit passed

---

## Timeline

| Phase | Duration | Start | End |
|-------|----------|-------|-----|
| 1. Schema | 1-2 days | Day 1 | Day 2 |
| 2. JWT Auth | 2-3 days | Day 3 | Day 5 |
| 3. Invitations | 1-2 days | Day 6 | Day 7 |
| 4. Webhooks | 2-3 days | Day 8 | Day 10 |
| 5. 3 UIs | 3-4 days | Day 11 | Day 14 |
| 6. Testing | 2-3 days | Day 15 | Day 17 |
| **Total** | **2-3 weeks** | | |

---

## Next Steps

1. ✅ Review this plan
2. [ ] Approve migration approach
3. [ ] Start Phase 1 (Schema updates)
4. [ ] Create checkpoint after Phase 1
5. [ ] Continue with remaining phases
6. [ ] Deploy to production

---

## Questions & Decisions

**Q: Should we migrate existing Manus OAuth users?**  
A: Yes, create migration script to convert `openId` users to JWT users with temporary passwords sent via email.

**Q: How long should invitation tokens be valid?**  
A: 24 hours (configurable)

**Q: Should webhooks be signed?**  
A: Yes, HMAC-SHA256 signature verification required.

**Q: Can employers and government use the same UI?**  
A: Yes, unified UI with role-based access control.

**Q: What about existing job applications?**  
A: All data preserved, no loss during migration.
