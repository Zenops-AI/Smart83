# Notification System - Usage Examples

## Quick Start

The notification system is now fully integrated into Smart83 Enhanced. Here's how to use it:

---

## 1. Toast Notifications (Temporary Pop-ups)

Toast notifications appear briefly and auto-dismiss. Perfect for quick feedback on user actions.

### Basic Usage

```typescript
import { useToast } from "@/components/Toast";

function MyComponent() {
  const { showToast } = useToast();

  const handleSaveJob = async () => {
    try {
      await saveJobMutation.mutateAsync({ jobId: 123 });
      showToast({
        type: "success",
        title: "Saved!",
        message: "Job added to your saved list",
        duration: 3000, // Auto-dismiss after 3 seconds
      });
    } catch (error) {
      showToast({
        type: "error",
        title: "Error",
        message: "Failed to save job",
        duration: 5000,
      });
    }
  };

  return <button onClick={handleSaveJob}>Save Job</button>;
}
```

### Toast Types

```typescript
// Success - Green toast
showToast({
  type: "success",
  title: "Success!",
  message: "Operation completed",
});

// Error - Red toast
showToast({
  type: "error",
  title: "Error",
  message: "Something went wrong",
});

// Info - Blue toast
showToast({
  type: "info",
  title: "Info",
  message: "Here's some information",
});

// Warning - Yellow toast
showToast({
  type: "warning",
  title: "Warning",
  message: "Be careful with this action",
});
```

### Toast with Action Button

```typescript
showToast({
  type: "info",
  title: "Changes saved",
  message: "Your changes have been saved",
  action: {
    label: "Undo",
    onClick: () => {
      // Handle undo
    },
  },
  duration: 5000,
});
```

---

## 2. Notification Center (Persistent Notifications)

Persistent notifications are stored in the database and appear in the Notification Center. Users can mark as read, delete, or navigate to related content.

### Add Notification Bell to Header

```typescript
// In your header/sidebar component
import { NotificationBell, NotificationCenter } from "@/components/NotificationCenter";
import { useState } from "react";

function Header() {
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] =
    useState(false);

  return (
    <div className="flex items-center gap-4">
      <NotificationBell onClick={() => setIsNotificationCenterOpen(true)} />
      <NotificationCenter
        isOpen={isNotificationCenterOpen}
        onClose={() => setIsNotificationCenterOpen(false)}
      />
    </div>
  );
}
```

### Create Notifications Programmatically

```typescript
import { useToast } from "@/components/Toast";
import { useNotifications } from "@/contexts/NotificationContext";
import { trpc } from "@/lib/trpc";

function JobApplicationForm() {
  const { showToast } = useToast();
  const { refetch: refetchNotifications } = useNotifications();
  const createNotificationMutation = trpc.notifications.create.useMutation();

  const handleSubmitApplication = async (jobId: number) => {
    try {
      // Submit application
      await submitApplicationMutation.mutateAsync({ jobId });

      // Show toast for immediate feedback
      showToast({
        type: "success",
        title: "Application Sent!",
        message: "Your application has been submitted",
      });

      // Create persistent notification
      await createNotificationMutation.mutateAsync({
        type: "application_update",
        title: "Application Submitted",
        content: "Your application to XYZ Corp has been submitted successfully",
        actionUrl: `/applications/${jobId}`,
      });

      // Refresh notification list
      await refetchNotifications();
    } catch (error) {
      showToast({
        type: "error",
        title: "Error",
        message: "Failed to submit application",
      });
    }
  };

  return <button onClick={() => handleSubmitApplication(123)}>Apply</button>;
}
```

### Use Notification Context

```typescript
import { useNotifications } from "@/contexts/NotificationContext";

function NotificationStats() {
  const {
    notifications,
    unreadCount,
    isLoading,
    filters,
    setFilters,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
  } = useNotifications();

  return (
    <div>
      <h2>Unread: {unreadCount}</h2>
      <p>Total: {notifications.length}</p>

      {/* Mark all as read */}
      <button onClick={() => markAllAsRead()}>Mark all as read</button>

      {/* Clear all notifications */}
      <button onClick={() => clearAll()}>Clear all</button>

      {/* Filter by type */}
      <button onClick={() => setFilters({ type: "job_alert" })}>
        Show job alerts only
      </button>

      {/* Filter unread */}
      <button onClick={() => setFilters({ isRead: false })}>
        Show unread only
      </button>

      {/* List notifications */}
      {notifications.map((notification) => (
        <div key={notification.id}>
          <h3>{notification.title}</h3>
          <p>{notification.content}</p>
          <button onClick={() => markAsRead(notification.id)}>
            Mark as read
          </button>
          <button onClick={() => deleteNotification(notification.id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
```

---

## 3. Integration Examples

### Job Bookmark

```typescript
// In JobCard.tsx
import { useToast } from "@/components/Toast";
import { useNotifications } from "@/contexts/NotificationContext";
import { trpc } from "@/lib/trpc";

function JobCard({ job }) {
  const { showToast } = useToast();
  const { refetch } = useNotifications();
  const bookmarkMutation = trpc.bookmarks.create.useMutation();
  const createNotification = trpc.notifications.create.useMutation();

  const handleBookmark = async () => {
    try {
      await bookmarkMutation.mutateAsync({ jobId: job.id });

      // Toast for immediate feedback
      showToast({
        type: "success",
        title: "Saved!",
        message: `${job.title} added to your saved jobs`,
      });

      // Persistent notification
      await createNotification.mutateAsync({
        type: "job_alert",
        title: "Job Saved",
        content: `You saved "${job.title}" at ${job.company}`,
        actionUrl: `/saved-jobs`,
      });

      await refetch();
    } catch (error) {
      showToast({
        type: "error",
        title: "Error",
        message: "Failed to save job",
      });
    }
  };

  return <button onClick={handleBookmark}>❤️ Save</button>;
}
```

### Sync Status

```typescript
// In App.tsx or a sync status component
import { useToast } from "@/components/Toast";
import { useEffect } from "react";

function SyncStatusMonitor() {
  const { showToast } = useToast();

  useEffect(() => {
    const handleOnline = () => {
      showToast({
        type: "success",
        title: "Back Online",
        message: "Your changes will be synced",
        duration: 3000,
      });
    };

    const handleOffline = () => {
      showToast({
        type: "warning",
        title: "You're Offline",
        message: "Changes will sync when you're back online",
        duration: 5000,
      });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return null;
}
```

### Error Handling

```typescript
// In any component making API calls
import { useToast } from "@/components/Toast";
import { trpc } from "@/lib/trpc";

function DataFetcher() {
  const { showToast } = useToast();
  const query = trpc.jobs.list.useQuery(undefined, {
    onError: (error) => {
      showToast({
        type: "error",
        title: "Failed to load jobs",
        message: error.message || "Please try again",
        duration: 5000,
      });
    },
  });

  return <div>{/* render data */}</div>;
}
```

---

## 4. Notification Types

The notification system supports these types:

```typescript
type NotificationType = "job_alert" | "application_update" | "message" | "system";

// job_alert - Job-related notifications (saved, recommended, etc.)
// application_update - Application status changes
// message - New messages from employers
// system - System notifications (sync status, errors, etc.)
```

---

## 5. Best Practices

### ✅ Do's

- Use toasts for quick feedback (success, error, info)
- Use persistent notifications for important events
- Always provide clear, actionable messages
- Use `actionUrl` to let users navigate to related content
- Handle errors gracefully with appropriate toast types
- Refetch notifications after creating new ones

### ❌ Don'ts

- Don't spam users with too many toasts
- Don't use toasts for critical information (use persistent notifications)
- Don't forget to handle loading states
- Don't create notifications without user context
- Don't hardcode notification messages (use i18n)

---

## 6. API Reference

### Toast Provider

```typescript
interface ToastMessage {
  id: string;
  type: "success" | "error" | "info" | "warning";
  title: string;
  message: string;
  duration?: number; // milliseconds, default 3000
  action?: {
    label: string;
    onClick: () => void;
  };
}

// Hook
const { showToast, removeToast } = useToast();

// Methods
showToast(toast: Omit<ToastMessage, "id">) => void;
removeToast(id: string) => void;
```

### Notification Context

```typescript
interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  filters: {
    type?: string;
    isRead?: boolean;
  };
  setFilters: (filters) => void;
  markAsRead: (notificationId: number) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: number) => Promise<void>;
  clearAll: () => Promise<void>;
  refetch: () => Promise<void>;
}

// Hook
const context = useNotifications();
```

### tRPC Endpoints

```typescript
// List all notifications
trpc.notifications.list.useQuery()

// List unread only
trpc.notifications.listUnread.useQuery()

// Create notification
trpc.notifications.create.useMutation()

// Mark as read
trpc.notifications.markAsRead.useMutation()

// Mark all as read
trpc.notifications.markAllAsRead.useMutation()

// Delete notification
trpc.notifications.delete.useMutation()

// Clear all
trpc.notifications.clearAll.useMutation()

// Get unread count
trpc.notifications.getUnreadCount.useQuery()
```

---

## 7. Testing

```typescript
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ToastProvider, useToast } from "@/components/Toast";

function TestComponent() {
  const { showToast } = useToast();
  return (
    <button onClick={() => showToast({ type: "success", title: "Test", message: "Test message" })}>
      Show Toast
    </button>
  );
}

test("shows toast on button click", async () => {
  const user = userEvent.setup();
  render(
    <ToastProvider>
      <TestComponent />
    </ToastProvider>
  );

  const button = screen.getByRole("button");
  await user.click(button);

  await waitFor(() => {
    expect(screen.getByText("Test")).toBeInTheDocument();
    expect(screen.getByText("Test message")).toBeInTheDocument();
  });
});
```

---

## Summary

The notification system provides:

1. **Toast Notifications** - Quick, temporary feedback
2. **Notification Center** - Persistent, searchable notifications
3. **Full Integration** - Works seamlessly with existing tRPC endpoints
4. **Type Safety** - Full TypeScript support
5. **Database Persistence** - Notifications stored in MySQL
6. **Real-time Updates** - Optimistic updates for instant feedback

Start using it today by importing `useToast()` and `useNotifications()` in your components!
