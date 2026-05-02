# Smart83 Enhanced - Notification System Architecture

## System Overview

The notification system consists of **three interconnected layers**: Frontend UI, Backend API, and Database persistence. All components communicate through tRPC for type-safe, real-time data flow.

---

## 1. Architecture Layers

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND (React)                          │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────┐         ┌──────────────────────────────┐  │
│  │  Toast Provider  │         │  Notification Context        │  │
│  │  - useToast()    │         │  - useNotifications()        │  │
│  │  - showToast()   │         │  - notificationList          │  │
│  └────────┬─────────┘         │  - unreadCount               │  │
│           │                   │  - filters                   │  │
│           │                   └──────────────────────────────┘  │
│  ┌────────▼─────────────────────────────────────────────────┐   │
│  │         UI Components                                     │   │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │   │
│  │  │ Toast Stack  │  │ Notification │  │ Notification │   │   │
│  │  │ (auto-dismiss)  │ Bell Icon    │  │ Center Modal │   │   │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │   │
│  └────────┬─────────────────────────────────────────────────┘   │
└───────────┼────────────────────────────────────────────────────┘
            │ tRPC Calls
            │
┌───────────▼────────────────────────────────────────────────────┐
│                    tRPC API Layer                               │
├────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  notifications Router                                    │  │
│  │  ├─ create()        → Create new notification           │  │
│  │  ├─ list()          → Fetch all notifications           │  │
│  │  ├─ listUnread()    → Fetch unread only                 │  │
│  │  ├─ markAsRead()    → Mark single as read               │  │
│  │  ├─ markAllAsRead() → Mark all as read                  │  │
│  │  ├─ delete()        → Delete notification               │  │
│  │  └─ clearAll()      → Delete all notifications          │  │
│  └──────────────────────────────────────────────────────────┘  │
└───────────┬────────────────────────────────────────────────────┘
            │ SQL Queries
            │
┌───────────▼────────────────────────────────────────────────────┐
│                    Database Layer (MySQL)                       │
├────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  notifications Table                                     │  │
│  │  ├─ id (PK)                                              │  │
│  │  ├─ userId (FK)                                          │  │
│  │  ├─ type (enum: success, error, info, warning, job)     │  │
│  │  ├─ title                                                │  │
│  │  ├─ message                                              │  │
│  │  ├─ actionUrl (optional)                                 │  │
│  │  ├─ isRead (boolean)                                     │  │
│  │  ├─ createdAt (timestamp)                                │  │
│  │  └─ expiresAt (optional, for auto-cleanup)               │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

---

## 2. Component Connections

### 2.1 Toast Notification Flow

```
User Action (e.g., "Save Job")
    ↓
Component calls useToast().showToast({...})
    ↓
Toast Provider renders Toast component
    ↓
Toast appears on screen with animation
    ↓
Auto-dismiss after 3-5 seconds OR
User clicks dismiss button
    ↓
Toast removed from DOM
```

**Example:**
```typescript
// In JobCard.tsx
const { showToast } = useToast();

const handleBookmark = async () => {
  try {
    await bookmarkMutation.mutateAsync({ jobId });
    showToast({
      type: "success",
      title: "Saved!",
      message: "Job added to your saved list",
      duration: 3000
    });
  } catch (error) {
    showToast({
      type: "error",
      title: "Error",
      message: "Failed to save job",
      duration: 5000
    });
  }
};
```

---

### 2.2 Notification Center Flow

```
User clicks Notification Bell Icon
    ↓
NotificationCenter modal opens
    ↓
useNotifications() hook fetches from backend
    ↓
tRPC call: notifications.list()
    ↓
Backend queries notifications table
    ↓
Returns list of notifications (sorted by date)
    ↓
NotificationCenter renders list
    ↓
User can:
  - Click to view details
  - Mark as read/unread
  - Delete individual notification
  - Clear all notifications
    ↓
Changes update backend via tRPC
    ↓
Database updates notification record
    ↓
UI updates in real-time (optimistic update)
```

---

### 2.3 Notification Creation Flow

```
Backend Event (e.g., job application submitted)
    ↓
Service calls createNotification()
    ↓
tRPC mutation: notifications.create({
  userId,
  type: "job",
  title: "Application Sent",
  message: "Your application to XYZ Corp was submitted",
  actionUrl: "/applications/123"
})
    ↓
Backend validates and inserts into database
    ↓
Returns notification object
    ↓
Frontend receives notification
    ↓
Two options:
  A) Show as toast (temporary)
  B) Add to notification center (persistent)
    ↓
User sees notification in both places
```

---

## 3. Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────────┐
│                    USER INTERACTIONS                             │
└────────┬─────────────────────────────────────────────────────────┘
         │
    ┌────▼─────────────────────────────────────────────────────┐
    │ EVENT TRIGGERS                                           │
    ├──────────────────────────────────────────────────────────┤
    │ • Job bookmarked                                         │
    │ • Job application submitted                             │
    │ • Sync status changed (online/offline)                  │
    │ • Error occurred                                        │
    │ • Admin job ingestion completed                         │
    │ • New message received                                  │
    └────┬──────────────────────────────────────────────────┘
         │
    ┌────▼──────────────────────────────────────────────────┐
    │ NOTIFICATION CREATION                                │
    ├────────────────────────────────────────────────────────┤
    │ showToast({                                           │
    │   type: "success|error|info|warning|job",            │
    │   title: "...",                                       │
    │   message: "...",                                     │
    │   duration: 3000,                                     │
    │   actionUrl?: "..."                                   │
    │ })                                                    │
    └────┬──────────────────────────────────────────────────┘
         │
    ┌────▼──────────────────────────────────────────────────┐
    │ DUAL RENDERING                                       │
    ├────────────────────────────────────────────────────────┤
    │                                                        │
    │ TOAST (Temporary)          NOTIFICATION (Persistent) │
    │ ├─ Auto-dismiss            ├─ Saved to database      │
    │ ├─ Stack display           ├─ Unread badge           │
    │ ├─ Quick feedback          ├─ Notification center    │
    │ └─ No persistence          └─ Can be marked as read  │
    │                                                        │
    └────┬──────────────────────────────────────────────────┘
         │
    ┌────▼──────────────────────────────────────────────────┐
    │ DATABASE PERSISTENCE                                 │
    ├────────────────────────────────────────────────────────┤
    │ INSERT INTO notifications (                          │
    │   userId, type, title, message,                      │
    │   actionUrl, isRead, createdAt, expiresAt            │
    │ ) VALUES (...)                                       │
    └────────────────────────────────────────────────────────┘
```

---

## 4. Component Relationships

### Toast Provider ↔ Toast Stack
- **Toast Provider** manages global toast state
- **Toast Stack** renders multiple toasts in a queue
- Communication: Context API
- Lifecycle: Temporary (auto-dismiss or manual close)

### Notification Context ↔ Notification Center
- **Notification Context** manages notification state and fetches from backend
- **Notification Center** displays notifications from context
- Communication: Context API + tRPC
- Lifecycle: Persistent (stored in database)

### Notification Bell Icon ↔ Notification Center
- **Bell Icon** shows unread count badge
- **Bell Icon** click opens **Notification Center** modal
- Communication: State management (Context)
- Lifecycle: Always visible in header

### Backend Services ↔ tRPC Router
- **Services** (jobScraper, applicationService, etc.) create notifications
- **tRPC Router** exposes notification endpoints
- Communication: Direct function calls
- Lifecycle: Triggered by business logic

### tRPC Router ↔ Database
- **tRPC Router** queries/inserts notifications
- **Database** stores notification records
- Communication: Drizzle ORM
- Lifecycle: Persistent storage

---

## 5. Integration Points

### 5.1 Job Bookmark Integration
```
User clicks heart icon on JobCard
    ↓
bookmarkMutation.mutate()
    ↓
Backend: db.createBookmark()
    ↓
showToast({ type: "success", title: "Saved!" })
    ↓
Toast appears + Notification created in DB
    ↓
Notification Center shows in bell icon
```

### 5.2 Job Application Integration
```
User submits application form
    ↓
applicationMutation.mutate()
    ↓
Backend: db.createApplication()
    ↓
showToast({ type: "success", title: "Application Sent!" })
    ↓
Toast appears + Notification created in DB
    ↓
Notification Center updated
```

### 5.3 Sync Status Integration
```
App detects offline/online status change
    ↓
syncStatusContext.setStatus()
    ↓
showToast({ type: "info", title: "You're offline" })
    ↓
Toast appears + Notification created in DB
    ↓
Notification Center shows sync status
```

### 5.4 Error Handling Integration
```
API call fails
    ↓
catch (error) block
    ↓
showToast({ type: "error", title: "Error", message: error.message })
    ↓
Toast appears + Notification created in DB
    ↓
User can see error history in Notification Center
```

### 5.5 Job Scraper Integration
```
Admin triggers job ingestion
    ↓
scraper.ingestJobs() completes
    ↓
Backend creates notification:
  "150 jobs scraped, 120 deduplicated, 95 stored"
    ↓
showToast({ type: "job", title: "Jobs Updated!" })
    ↓
Toast appears + Notification created in DB
    ↓
Admin can see scraper status in Notification Center
```

---

## 6. State Management Flow

```
┌─────────────────────────────────────────────────────────┐
│           Toast Provider State                          │
├─────────────────────────────────────────────────────────┤
│ {                                                       │
│   toasts: [                                             │
│     {                                                   │
│       id: "toast-1",                                    │
│       type: "success",                                  │
│       title: "Saved!",                                  │
│       message: "Job added to your saved list",          │
│       duration: 3000,                                   │
│       timestamp: Date.now()                             │
│     }                                                   │
│   ]                                                     │
│ }                                                       │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│        Notification Context State                       │
├─────────────────────────────────────────────────────────┤
│ {                                                       │
│   notifications: [                                      │
│     {                                                   │
│       id: 1,                                            │
│       userId: 123,                                      │
│       type: "job",                                      │
│       title: "Job Saved",                               │
│       message: "...",                                   │
│       isRead: false,                                    │
│       createdAt: "2026-03-11T...",                      │
│       actionUrl: "/jobs/456"                            │
│     }                                                   │
│   ],                                                    │
│   unreadCount: 5,                                       │
│   filters: {                                            │
│     type: "all",                                        │
│     isRead: "unread"                                    │
│   },                                                    │
│   isLoading: false                                      │
│ }                                                       │
└─────────────────────────────────────────────────────────┘
```

---

## 7. API Endpoints

### Notification Router Endpoints

```typescript
// Create notification
POST /api/trpc/notifications.create
{
  type: "success|error|info|warning|job",
  title: "string",
  message: "string",
  actionUrl?: "string"
}

// List all notifications
GET /api/trpc/notifications.list
Response: Notification[]

// List unread notifications
GET /api/trpc/notifications.listUnread
Response: Notification[]

// Mark as read
POST /api/trpc/notifications.markAsRead
{ notificationId: number }

// Mark all as read
POST /api/trpc/notifications.markAllAsRead
Response: { updated: number }

// Delete notification
POST /api/trpc/notifications.delete
{ notificationId: number }

// Clear all notifications
POST /api/trpc/notifications.clearAll
Response: { deleted: number }
```

---

## 8. Database Schema

```sql
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL,
  type ENUM('success', 'error', 'info', 'warning', 'job') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  actionUrl VARCHAR(500),
  isRead BOOLEAN DEFAULT FALSE,
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expiresAt TIMESTAMP NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_userId_createdAt (userId, createdAt DESC),
  INDEX idx_userId_isRead (userId, isRead)
);
```

---

## 9. Component Hierarchy

```
App.tsx
├── ToastProvider (wraps entire app)
│   └── Toast context available to all children
│
├── NotificationProvider (wraps entire app)
│   └── Notification context available to all children
│
├── Header
│   └── NotificationBellIcon
│       ├── Shows unread count badge
│       └── Opens NotificationCenter modal on click
│
├── NotificationCenter (Modal)
│   ├── NotificationList
│   │   └── NotificationItem (repeating)
│   │       ├── Title + Message
│   │       ├── Timestamp
│   │       ├── Mark as read/unread button
│   │       └── Delete button
│   │
│   ├── NotificationFilters
│   │   ├─ Filter by type (all, success, error, job, etc.)
│   │   └─ Filter by read status (all, unread)
│   │
│   └── ClearAll button
│
├── JobCard
│   ├── Bookmark button
│   │   └── Shows toast on click
│   │
│   └── Apply button
│       └── Shows toast on click
│
└── Other Pages
    └── Any component can call useToast() or useNotifications()
```

---

## 10. Real-World Example: Complete Flow

### Scenario: User bookmarks a job

**Step 1: User clicks bookmark button**
```typescript
// JobCard.tsx
const handleBookmark = async () => {
  try {
    await bookmarkMutation.mutateAsync({ jobId: 123 });
    // Toast shown immediately
    showToast({
      type: "success",
      title: "Saved!",
      message: "Job added to your saved list"
    });
  } catch (error) {
    showToast({
      type: "error",
      title: "Error",
      message: "Failed to save job"
    });
  }
};
```

**Step 2: Backend processes bookmark**
```typescript
// routers.ts
bookmarks: {
  create: protectedProcedure
    .input(z.object({ jobId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const bookmark = await db.createBookmark({
        userId: ctx.user.id,
        jobId: input.jobId
      });
      
      // Create notification
      await notificationService.create({
        userId: ctx.user.id,
        type: "job",
        title: "Job Saved",
        message: "You saved a job to your list",
        actionUrl: `/bookmarks`
      });
      
      return bookmark;
    })
}
```

**Step 3: Notification stored in database**
```sql
INSERT INTO notifications (userId, type, title, message, actionUrl)
VALUES (123, 'job', 'Job Saved', 'You saved a job to your list', '/bookmarks');
```

**Step 4: Frontend receives response**
- Toast appears on screen (auto-dismiss after 3s)
- Notification added to notification context
- Notification Center updates with new notification
- Bell icon badge increments unread count

**Step 5: User clicks notification bell**
- NotificationCenter modal opens
- Shows: "Job Saved - You saved a job to your list"
- User can click to go to /bookmarks
- User can mark as read
- User can delete notification

---

## 11. Summary of Connections

| Component | Connects To | Communication | Purpose |
|-----------|-------------|----------------|---------|
| Toast Provider | Toast Stack | Context API | Display temporary notifications |
| Notification Context | Notification Center | Context API + tRPC | Manage persistent notifications |
| Notification Bell | Notification Center | State/Event | Show unread count, open modal |
| UI Components | Toast Provider | useToast() hook | Show quick feedback |
| UI Components | Notification Context | useNotifications() hook | Access notification data |
| tRPC Router | Database | Drizzle ORM | Persist notifications |
| Backend Services | tRPC Router | Direct calls | Create notifications |
| Job Scraper | Notification System | Direct calls | Notify admin of scraper status |
| Application Service | Notification System | Direct calls | Notify user of application status |
| Bookmark Service | Notification System | Direct calls | Notify user of bookmark action |

---

## Conclusion

The notification system is a **three-layer architecture** with clear separation of concerns:

1. **Frontend Layer** - UI components (Toast, Notification Center, Bell Icon)
2. **API Layer** - tRPC endpoints for CRUD operations
3. **Database Layer** - Persistent storage of notifications

All components are **loosely coupled** through Context API and tRPC, making the system **scalable, maintainable, and easy to extend** with new notification types and triggers.
