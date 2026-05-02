# Smart83 API Contract Alignment

## Phase 2: tRPC Endpoint Compatibility

This document defines the complete API contract for smart83-enhanced and provides alignment points with smart83-frontend.

---

## Current smart83-enhanced Endpoints

### Authentication (auth)
```typescript
auth: {
  me: publicProcedure.query()
    // Returns: { id, email, name, role, createdAt } | null
  
  login: protectedProcedure.mutation({ email, password })
    // Returns: { user, token }
  
  logout: publicProcedure.mutation()
    // Returns: { success: boolean }
}
```

### Jobs (jobs)
```typescript
jobs: {
  list: publicProcedure.query({ limit, offset })
    // Returns: Job[]
  
  getById: publicProcedure.query({ id })
    // Returns: Job | null
  
  search: publicProcedure.query({ query, location, page })
    // Returns: Job[]
  
  searchByTitle: publicProcedure.query({ title })
    // Returns: Job[]
  
  searchByLocation: publicProcedure.query({ location })
    // Returns: Job[]
  
  searchRemote: publicProcedure.query()
    // Returns: Job[]
  
  searchGovernment: publicProcedure.query()
    // Returns: Job[]
}
```

### Applications (applications)
```typescript
applications: {
  list: protectedProcedure.query()
    // Returns: Application[]
  
  create: protectedProcedure.mutation({ jobId, coverLetter })
    // Returns: { id, jobId, userId, status, createdAt }
  
  update: protectedProcedure.mutation({ id, status })
    // Returns: Application
  
  delete: protectedProcedure.mutation({ id })
    // Returns: { success: boolean }
}
```

### Bookmarks (bookmarks)
```typescript
bookmarks: {
  list: protectedProcedure.query()
    // Returns: Bookmark[]
  
  create: protectedProcedure.mutation({ jobId })
    // Returns: Bookmark
  
  delete: protectedProcedure.mutation({ jobId })
    // Returns: { success: boolean }
}
```

### Documents (documents)
```typescript
documents: {
  list: protectedProcedure.query()
    // Returns: Document[]
  
  getByType: protectedProcedure.query({ type })
    // Returns: Document[]
  
  upload: protectedProcedure.mutation({ type, file, url })
    // Returns: { id, url, type, uploadedAt }
}
```

### Messages (messages)
```typescript
messages: {
  getConversation: publicProcedure.query({ conversationId })
    // Returns: Message[]
  
  sendMessage: protectedProcedure.mutation({ conversationId, content })
    // Returns: Message
  
  listConversations: protectedProcedure.query()
    // Returns: Conversation[]
}
```

### Sync (sync)
```typescript
sync: {
  syncQueue: protectedProcedure.mutation()
    // Returns: { synced: number, failed: number }
}
```

### Analytics (analytics)
```typescript
analytics: {
  trackJobView: protectedProcedure.mutation({ jobId, duration })
    // Returns: { success: boolean }
  
  trackJobSwipe: protectedProcedure.mutation({ jobId, direction })
    // Returns: { success: boolean }
  
  trackJobApplication: protectedProcedure.mutation({ jobId })
    // Returns: { success: boolean }
  
  trackJobBookmark: protectedProcedure.mutation({ jobId })
    // Returns: { success: boolean }
  
  getUserAnalytics: protectedProcedure.query()
    // Returns: Analytics
  
  getTrendingJobs: protectedProcedure.query({ limit })
    // Returns: Job[]
}
```

### Z83 Forms (z83)
```typescript
z83: {
  get: protectedProcedure.query()
    // Returns: Z83Form | null
  
  update: protectedProcedure.mutation({ formData })
    // Returns: Z83Form
  
  submit: protectedProcedure.mutation({ formData })
    // Returns: { id, status, submittedAt }
}
```

### Profiles (profiles)
```typescript
profiles: {
  get: protectedProcedure.query()
    // Returns: Profile
  
  update: protectedProcedure.mutation({ name, email, phone, location })
    // Returns: Profile
}
```

### Feature Flags (featureFlags)
```typescript
featureFlags: {
  isEnabled: publicProcedure.query({ flag })
    // Returns: { enabled: boolean }
  
  getAll: publicProcedure.query()
    // Returns: FeatureFlag[]
}
```

### Job Scraper (scraper)
```typescript
scraper: {
  ingestJobs: protectedProcedure.mutation()
    // Returns: { ingested: number, failed: number, errors: string[] }
  
  getStatus: protectedProcedure.query()
    // Returns: { status, lastRun, nextRun, totalJobs, errors }
}
```

### Notifications (notifications)
```typescript
notifications: {
  list: protectedProcedure.query({ filter, limit, offset })
    // Returns: Notification[]
  
  listUnread: protectedProcedure.query()
    // Returns: Notification[]
  
  create: protectedProcedure.mutation({ type, title, content, actionUrl })
    // Returns: Notification
  
  markAsRead: protectedProcedure.mutation({ id })
    // Returns: Notification
  
  markAllAsRead: protectedProcedure.mutation()
    // Returns: { updated: number }
  
  delete: protectedProcedure.mutation({ id })
    // Returns: { success: boolean }
  
  clearAll: protectedProcedure.mutation()
    // Returns: { deleted: number }
  
  getUnreadCount: protectedProcedure.query()
    // Returns: { count: number }
}
```

---

## Expected smart83-frontend Endpoints

Based on shared-types and architecture documentation, smart83-frontend should have:

```typescript
auth: {
  me: publicProcedure.query()
  login: publicProcedure.mutation({ email, password })
  logout: publicProcedure.mutation()
}

jobs: {
  list: publicProcedure.query({ limit, offset })
  getById: publicProcedure.query({ id })
  search: publicProcedure.query({ query, location })
  bookmark: protectedProcedure.mutation({ jobId })
}

applications: {
  create: protectedProcedure.mutation({ jobId })
  list: protectedProcedure.query()
  update: protectedProcedure.mutation({ id, status })
  delete: protectedProcedure.mutation({ id })
}

bookmarks: {
  list: protectedProcedure.query()
  create: protectedProcedure.mutation({ jobId })
  delete: protectedProcedure.mutation({ jobId })
}

profiles: {
  get: protectedProcedure.query()
  update: protectedProcedure.mutation({ data })
}

z83: {
  get: protectedProcedure.query()
  update: protectedProcedure.mutation({ formData })
}
```

---

## Alignment Assessment

### ✅ Aligned Endpoints
- `auth.me` - Same signature
- `auth.logout` - Same signature
- `jobs.list` - Compatible (same parameters)
- `jobs.getById` - Compatible
- `applications.list` - Same signature
- `applications.create` - Compatible
- `applications.update` - Compatible
- `applications.delete` - Compatible
- `bookmarks.list` - Same signature
- `bookmarks.create` - Compatible
- `bookmarks.delete` - Compatible
- `profiles.get` - Same signature
- `profiles.update` - Compatible
- `z83.get` - Same signature
- `z83.update` - Compatible

### ⚠️ Endpoints Needing Review
- `jobs.search` - Multiple search variants in enhanced (searchByTitle, searchByLocation, searchRemote, searchGovernment)
- `jobs.bookmark` - Not present in enhanced (uses bookmarks.create instead)
- `analytics.*` - Not in frontend specification
- `scraper.*` - Not in frontend specification
- `notifications.*` - May need alignment on filtering/pagination

### 🔴 Potential Conflicts
- Job search strategy differs (multiple endpoints vs single search)
- Analytics tracking not standardized across apps
- Notification filtering may differ

---

## Recommendations for Alignment

### 1. Consolidate Job Search
**Current (Enhanced):**
```typescript
searchByTitle: query({ title })
searchByLocation: query({ location })
searchRemote: query()
searchGovernment: query()
```

**Recommended (Unified):**
```typescript
search: query({ 
  query?: string,
  location?: string,
  remote?: boolean,
  government?: boolean,
  limit?: number,
  offset?: number
})
```

### 2. Standardize Bookmark Operations
**Option A: Use dedicated bookmarks router**
```typescript
bookmarks: {
  create: mutation({ jobId })
  delete: mutation({ jobId })
  list: query()
}
```

**Option B: Add bookmark method to jobs router**
```typescript
jobs: {
  bookmark: mutation({ jobId })
  unbookmark: mutation({ jobId })
}
```

**Recommendation:** Keep Option A (current approach) - cleaner separation of concerns

### 3. Analytics Integration
**Recommendation:** Keep analytics as admin-only endpoints, not exposed to mobile/frontend

### 4. Notification Alignment
**Standardize pagination:**
```typescript
notifications: {
  list: query({ 
    filter?: 'all' | 'unread' | 'read',
    limit?: number,
    offset?: number
  })
}
```

---

## Implementation Plan

### Phase 2a: Consolidate Job Search (1-2 hours)
1. Create unified `search` endpoint
2. Keep legacy endpoints for backward compatibility (deprecated)
3. Update tests
4. Verify no breaking changes

### Phase 2b: Align Response Formats (2-3 hours)
1. Ensure all responses use shared types (JobModel, etc.)
2. Verify field names match across apps
3. Test with shared-types conversion functions
4. Update documentation

### Phase 2c: Standardize Error Handling (1-2 hours)
1. Define standard error response format
2. Implement consistent error codes
3. Add error handling tests
4. Document error responses

### Phase 2d: Create Compatibility Tests (2-3 hours)
1. Write tests for endpoint compatibility
2. Test with both enhanced and frontend clients
3. Verify data consistency
4. Document test results

---

## Testing Strategy

### Unit Tests
- Each endpoint returns correct type
- Error handling works as expected
- Authorization checks work

### Integration Tests
- Endpoints work with shared database
- Cross-app data consistency
- Authentication flow works

### Contract Tests
- Responses match shared types
- Field names are consistent
- Error formats are standardized

---

## Timeline

| Task | Duration | Status |
|------|----------|--------|
| Consolidate job search | 1-2h | Pending |
| Align response formats | 2-3h | Pending |
| Standardize error handling | 1-2h | Pending |
| Create compatibility tests | 2-3h | Pending |
| **Total** | **6-10h** | |

---

## Next Steps

1. **Immediate:** Review this alignment document with frontend team
2. **Short-term:** Implement recommended changes
3. **Medium-term:** Test with shared database
4. **Long-term:** Deploy and monitor compatibility

Ready to proceed with Phase 2 implementation?
