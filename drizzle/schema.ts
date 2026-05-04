import { mysqlTable, int, varchar, text, timestamp, boolean, mysqlEnum, json, index, date } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).notNull().unique(),
  /** Hashed password for email/password authentication */
  passwordHash: varchar("passwordHash", { length: 255 }),
  loginMethod: varchar("loginMethod", { length: 64 }).default("oauth"),
  role: mysqlEnum("role", ["user", "admin", "founder", "employer", "government"]).default("user").notNull(),
  // User profile data
  idNumber: varchar("idNumber", { length: 20 }),
  phone: varchar("phone", { length: 20 }),
  location: text("location"),
  profileData: json("profileData"),
  // Biometric & Security
  biometricEnabled: boolean("biometricEnabled").default(false),
  // Preferences
  language: varchar("language", { length: 10 }).default("en"),
  theme: varchar("theme", { length: 10 }).default("light"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Jobs table - stores available job listings
export const jobs = mysqlTable("jobs", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  company: varchar("company", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }),
  salary: varchar("salary", { length: 100 }),
  salaryMin: int("salaryMin"), // Minimum salary in ZAR
  salaryMax: int("salaryMax"), // Maximum salary in ZAR
  salaryCurrency: varchar("salaryCurrency", { length: 10 }).default("ZAR"),
  salaryPeriod: varchar("salaryPeriod", { length: 20 }).default("YEAR"), // YEAR, MONTH, HOUR
  employmentType: varchar("employmentType", { length: 50 }).default("FULLTIME"), // FULLTIME, CONTRACT, TEMPORARY
  isRemote: boolean("isRemote").default(false),
  isGovernment: boolean("isGovernment").default(false),
  requiresZ83: boolean("requiresZ83").default(false),
  isVerified: boolean("isVerified").default(false),
  requirements: json("requirements"), // Array of requirement strings
  skills: json("skills"), // Array of required skills
  formType: varchar("formType", { length: 50 }).default("Z83"), // Z83, Z84, etc.
  requiredDocuments: json("requiredDocuments"), // Array of document types
  externalUrl: text("externalUrl"),
  externalId: varchar("externalId", { length: 255 }).unique(), // Unique identifier from external source (e.g., pnet-company-title)
  applicationDeadline: timestamp("applicationDeadline"),
  postedAt: timestamp("postedAt"),
  source: varchar("source", { length: 100 }).default("jsearch"), // jsearch, scraper, manual, etc.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  companyIdx: index("company_idx").on(table.company),
  governmentIdx: index("government_idx").on(table.isGovernment),
  z83Idx: index("z83_idx").on(table.requiresZ83),
}));

export type Job = typeof jobs.$inferSelect;
export type InsertJob = typeof jobs.$inferInsert;

// Applications table - tracks user applications
export const applications = mysqlTable("applications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  jobId: int("jobId").notNull(),
  status: mysqlEnum("status", ["draft", "submitted", "reviewed", "rejected", "accepted"]).default("draft"),
  formData: json("formData"), // Submitted form data
  documents: json("documents"), // Array of document IDs/URLs
  appliedAt: timestamp("appliedAt"),
  submittedAt: timestamp("submittedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userJobIdx: index("user_job_idx").on(table.userId, table.jobId),
}));

export type Application = typeof applications.$inferSelect;
export type InsertApplication = typeof applications.$inferInsert;

// Documents table - stores user documents
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: varchar("type", { length: 50 }).notNull(), // ID, Certificate, Z83, etc.
  name: varchar("name", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  fileKey: text("fileKey"), // S3 key for reference
  expiryDate: timestamp("expiryDate"),
  verified: boolean("verified").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userTypeIdx: index("user_type_idx").on(table.userId, table.type),
}));

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

// Messages table - employer-candidate chat
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  senderId: int("senderId").notNull(),
  receiverId: int("receiverId").notNull(),
  content: text("content").notNull(),
  attachments: json("attachments"), // Array of file URLs
  read: boolean("read").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  conversationIdx: index("conversation_idx").on(table.conversationId),
  senderIdx: index("sender_idx").on(table.senderId),
}));

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

// Conversations table - chat threads
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  employerId: int("employerId"),
  employerName: varchar("employerName", { length: 255 }),
  jobId: int("jobId"),
  lastMessageAt: timestamp("lastMessageAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdx: index("user_idx").on(table.userId),
}));

export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

// Analytics table - application and activity tracking
export const analytics = mysqlTable("analytics", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  eventType: varchar("eventType", { length: 50 }).notNull(), // swipe, apply, view, etc.
  eventData: json("eventData"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
}, (table) => ({
  userEventIdx: index("user_event_idx").on(table.userId, table.eventType),
}));

export type Analytics = typeof analytics.$inferSelect;
export type InsertAnalytics = typeof analytics.$inferInsert;

// Feature flags table
export const featureFlags = mysqlTable("featureFlags", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  description: text("description"),
  enabled: boolean("enabled").default(false),
  rolloutPercentage: int("rolloutPercentage").default(0), // 0-100
  config: json("config"), // Additional configuration
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type FeatureFlag = typeof featureFlags.$inferSelect;
export type InsertFeatureFlag = typeof featureFlags.$inferInsert;

// Sync queue table - for offline-first sync
export const syncQueue = mysqlTable("syncQueue", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  action: varchar("action", { length: 50 }).notNull(), // APPLY, DISMISS, UPDATE_PROFILE
  payload: json("payload").notNull(),
  status: mysqlEnum("status", ["pending", "syncing", "synced", "failed"]).default("pending"),
  retries: int("retries").default(0),
  error: text("error"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userStatusIdx: index("user_status_idx").on(table.userId, table.status),
}));

export type SyncQueueEntry = typeof syncQueue.$inferSelect;
export type InsertSyncQueueEntry = typeof syncQueue.$inferInsert;

// Bookmarks table - for saved jobs
export const bookmarks = mysqlTable("bookmarks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  jobId: varchar("jobId", { length: 255 }).notNull(),
  jobTitle: varchar("jobTitle", { length: 255 }).notNull(),
  employer: varchar("employer", { length: 255 }),
  location: varchar("location", { length: 255 }),
  salary: varchar("salary", { length: 100 }),
  jobUrl: text("jobUrl"),
  notes: text("notes"), // User's personal notes about the job
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userJobIdx: index("user_job_idx").on(table.userId, table.jobId),
  userCreatedIdx: index("user_created_idx").on(table.userId, table.createdAt),
}));

export type Bookmark = typeof bookmarks.$inferSelect;
export type InsertBookmark = typeof bookmarks.$inferInsert;

// Sessions table - for session management
export const sessions = mysqlTable("sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdx: index("session_user_idx").on(table.userId),
  expiresIdx: index("session_expires_idx").on(table.expiresAt),
}));

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

// Refresh tokens table - for token rotation
export const refreshTokens = mysqlTable("refreshTokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  revokedAt: timestamp("revokedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdx: index("refresh_user_idx").on(table.userId),
  expiresIdx: index("refresh_expires_idx").on(table.expiresAt),
}));

export type RefreshToken = typeof refreshTokens.$inferSelect;
export type InsertRefreshToken = typeof refreshTokens.$inferInsert;

// Profiles table - extended user profile information
export const profiles = mysqlTable("profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  bio: text("bio"),
  profilePictureUrl: text("profilePictureUrl"),
  profilePictureKey: varchar("profilePictureKey", { length: 255 }),
  headline: varchar("headline", { length: 255 }),
  location: varchar("location", { length: 255 }),
  website: varchar("website", { length: 255 }),
  completionPercentage: int("completionPercentage").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = typeof profiles.$inferInsert;

// Education table - user education history
export const education = mysqlTable("education", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  institution: varchar("institution", { length: 255 }).notNull(),
  degree: varchar("degree", { length: 255 }).notNull(),
  fieldOfStudy: varchar("fieldOfStudy", { length: 255 }),
  startDate: date("startDate"),
  endDate: date("endDate"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdx: index("education_user_idx").on(table.userId),
}));

export type Education = typeof education.$inferSelect;
export type InsertEducation = typeof education.$inferInsert;

// Experience table - user work experience
export const experience = mysqlTable("experience", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull(),
  company: varchar("company", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }),
  startDate: date("startDate").notNull(),
  endDate: date("endDate"),
  currentlyWorking: boolean("currentlyWorking").default(false),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdx: index("experience_user_idx").on(table.userId),
}));

export type Experience = typeof experience.$inferSelect;
export type InsertExperience = typeof experience.$inferInsert;

// Skills table - user skills
export const skills = mysqlTable("skills", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  proficiency: mysqlEnum("proficiency", ["beginner", "intermediate", "advanced", "expert"]).default("intermediate"),
  endorsements: int("endorsements").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdx: index("skills_user_idx").on(table.userId),
  userNameIdx: index("skills_user_name_idx").on(table.userId, table.name),
}));

export type Skill = typeof skills.$inferSelect;
export type InsertSkill = typeof skills.$inferInsert;

// Notifications table - user notifications and alerts
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: mysqlEnum("type", ["job_alert", "application_update", "message", "system"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  read: boolean("read").default(false),
  actionUrl: text("actionUrl"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  userIdx: index("notifications_user_idx").on(table.userId),
  userReadIdx: index("notifications_user_read_idx").on(table.userId, table.read),
}));

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

// Z83 Forms table - for tracking Z83 form submissions
export const z83Forms = mysqlTable("z83Forms", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  applicationId: int("applicationId").references(() => applications.id, { onDelete: "set null" }),
  status: mysqlEnum("status", ["draft", "completed", "submitted", "rejected", "accepted"]).default("draft"),
  formData: json("formData").notNull(), // Complete Z83 form data
  pdfUrl: text("pdfUrl"),
  pdfKey: varchar("pdfKey", { length: 255 }),
  submittedAt: timestamp("submittedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdx: index("z83_user_idx").on(table.userId),
  applicationIdx: index("z83_application_idx").on(table.applicationId),
  statusIdx: index("z83_status_idx").on(table.status),
}));

export type Z83Form = typeof z83Forms.$inferSelect;
export type InsertZ83Form = typeof z83Forms.$inferInsert;


// Webhooks table - for third-party integrations
export const webhooks = mysqlTable("webhooks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  url: varchar("url", { length: 2048 }).notNull(),
  events: json("events"), // Array of event types to subscribe to
  isActive: boolean("isActive").default(true),
  secret: varchar("secret", { length: 255 }).notNull(), // For HMAC signature verification
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdx: index("webhooks_user_idx").on(table.userId),
}));

export type Webhook = typeof webhooks.$inferSelect;
export type InsertWebhook = typeof webhooks.$inferInsert;

// Webhook logs - for tracking delivery attempts
export const webhookLogs = mysqlTable("webhookLogs", {
  id: int("id").autoincrement().primaryKey(),
  webhookId: int("webhookId").notNull().references(() => webhooks.id, { onDelete: "cascade" }),
  eventType: varchar("eventType", { length: 255 }),
  payload: json("payload"),
  statusCode: int("statusCode"),
  response: text("response"),
  retryCount: int("retryCount").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  webhookIdx: index("webhookLogs_webhook_idx").on(table.webhookId),
  eventIdx: index("webhookLogs_event_idx").on(table.eventType),
}));

export type WebhookLog = typeof webhookLogs.$inferSelect;
export type InsertWebhookLog = typeof webhookLogs.$inferInsert;

// Admin invitations - for inviting new admins
export const adminInvitations = mysqlTable("adminInvitations", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  invitedBy: int("invitedBy").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: mysqlEnum("role", ["admin", "founder", "employer", "government"]).default("admin"),
  expiresAt: timestamp("expiresAt"),
  acceptedAt: timestamp("acceptedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => ({
  emailIdx: index("adminInvitations_email_idx").on(table.email),
  tokenIdx: index("adminInvitations_token_idx").on(table.token),
  invitedByIdx: index("adminInvitations_invitedBy_idx").on(table.invitedBy),
}));

export type AdminInvitation = typeof adminInvitations.$inferSelect;
export type InsertAdminInvitation = typeof adminInvitations.$inferInsert;


