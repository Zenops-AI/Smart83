import { eq, and, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  jobs,
  applications,
  documents,
  messages,
  conversations,
  analytics,
  syncQueue,
  featureFlags,
  bookmarks,
  notifications,
  type InsertBookmark,
  type InsertNotification,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    return;
  }

  try {
    const values: InsertUser = {
      email: user.email || `oauth-${user.openId}@smart83.local`,
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      if (field === "email") return; // email is already set above
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Job queries
export async function getJobs(limit: number = 10, offset: number = 0) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobs).limit(limit).offset(offset);
}

export async function getJobById(jobId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(jobs)
    .where(eq(jobs.id, jobId))
    .limit(1);
  return result[0];
}

// Application queries
export async function getUserApplications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(applications).where(eq(applications.userId, userId));
}

export async function createApplication(
  data: typeof applications.$inferInsert
) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(applications).values(data);
  return result;
}

export async function updateApplicationStatus(
  applicationId: number,
  status: "draft" | "submitted" | "reviewed" | "rejected" | "accepted"
) {
  const db = await getDb();
  if (!db) return undefined;
  return db
    .update(applications)
    .set({ status })
    .where(eq(applications.id, applicationId));
}

// Document queries
export async function getUserDocuments(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(documents).where(eq(documents.userId, userId));
}

export async function getDocumentsByType(userId: number, type: string) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(documents)
    .where(and(eq(documents.userId, userId), eq(documents.type, type)));
}

export async function createDocument(data: typeof documents.$inferInsert) {
  const db = await getDb();
  if (!db) return undefined;
  return db.insert(documents).values(data);
}

// Message queries
export async function getConversationMessages(conversationId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(messages)
    .where(eq(messages.conversationId, conversationId))
    .orderBy(asc(messages.createdAt));
}

export async function createMessage(data: typeof messages.$inferInsert) {
  const db = await getDb();
  if (!db) return undefined;
  return db.insert(messages).values(data);
}

export async function getUserConversations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(conversations)
    .where(eq(conversations.userId, userId))
    .orderBy(desc(conversations.lastMessageAt));
}

export async function createConversation(
  data: typeof conversations.$inferInsert
) {
  const db = await getDb();
  if (!db) return undefined;
  return db.insert(conversations).values(data);
}

// Analytics queries
export async function trackEvent(
  userId: number,
  eventType: string,
  eventData?: any
) {
  const db = await getDb();
  if (!db) return undefined;
  return db.insert(analytics).values({ userId, eventType, eventData });
}

export async function getUserAnalytics(userId: number, eventType?: string) {
  const db = await getDb();
  if (!db) return [];
  if (eventType) {
    return db
      .select()
      .from(analytics)
      .where(
        and(eq(analytics.userId, userId), eq(analytics.eventType, eventType))
      );
  }
  return db.select().from(analytics).where(eq(analytics.userId, userId));
}

// Sync queue queries
export async function getPendingSyncItems(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(syncQueue)
    .where(and(eq(syncQueue.userId, userId), eq(syncQueue.status, "pending")));
}

export async function addToSyncQueue(data: typeof syncQueue.$inferInsert) {
  const db = await getDb();
  if (!db) return undefined;
  return db.insert(syncQueue).values(data);
}

export async function updateSyncQueueStatus(
  syncId: number,
  status: string,
  error?: string
) {
  const db = await getDb();
  if (!db) return undefined;
  return db
    .update(syncQueue)
    .set({ status: status as any, error })
    .where(eq(syncQueue.id, syncId));
}

// Feature flags queries
export async function getFeatureFlag(name: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(featureFlags)
    .where(eq(featureFlags.name, name))
    .limit(1);
  return result[0];
}

export async function getAllFeatureFlags() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(featureFlags);
}

export async function isFeatureEnabled(
  name: string,
  userId?: number
): Promise<boolean> {
  const flag = await getFeatureFlag(name);
  if (!flag || !flag.enabled) return false;

  // Check rollout percentage
  const rolloutPercentage = flag.rolloutPercentage ?? 0;
  if (rolloutPercentage < 100 && userId) {
    const hash = (userId.toString() + name)
      .split("")
      .reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const percentage = (hash % 100) + 1;
    return percentage <= rolloutPercentage;
  }

  return true;
}

// Bookmarks queries
export async function createBookmark(data: InsertBookmark) {
  const db = await getDb();
  if (!db) return undefined;
  await db.insert(bookmarks).values(data);
  return data;
}

export async function deleteBookmark(userId: number, jobId: string) {
  const db = await getDb();
  if (!db) return undefined;
  return db
    .delete(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.jobId, jobId)));
}

export async function getUserBookmarks(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId))
    .orderBy(desc(bookmarks.createdAt));
}

export async function getBookmark(userId: number, jobId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.jobId, jobId)))
    .limit(1);
  return result[0];
}


// Notification functions
export async function createNotification(data: InsertNotification) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.insert(notifications).values(data);
  return result;
}

export async function getNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt));
}

export async function getUnreadNotifications(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(notifications)
    .where(and(
      eq(notifications.userId, userId),
      eq(notifications.read, false)
    ))
    .orderBy(desc(notifications.createdAt));
}

export async function markNotificationAsRead(notificationId: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db
    .update(notifications)
    .set({ read: true })
    .where(eq(notifications.id, notificationId));
}

export async function markAllNotificationsAsRead(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db
    .update(notifications)
    .set({ read: true })
    .where(eq(notifications.userId, userId));
}

export async function deleteNotification(notificationId: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db
    .delete(notifications)
    .where(eq(notifications.id, notificationId));
}

export async function clearAllNotifications(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  return db
    .delete(notifications)
    .where(eq(notifications.userId, userId));
}

export async function getUnreadNotificationCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db
    .select()
    .from(notifications)
    .where(and(
      eq(notifications.userId, userId),
      eq(notifications.read, false)
    ));
  return result.length;
}
