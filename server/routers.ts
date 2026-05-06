import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import {
  generateJobSuggestions,
  analyzeApplicationPatterns,
} from "./services/aiSuggestions";
import { syncUserQueue } from "./services/offlineSync";
import { generateZ83PDF, validateZ83FormData } from "./services/z83Generator";
import {
  fetchJobsFromJSearch,
  fetchAllSouthAfricanJobs,
  searchJobsByTitle,
  searchJobsByLocation,
  searchRemoteJobs,
  searchGovernmentJobs,
} from "./services/jobDataFetcher";
import { analyticsRouter } from "./routers/analytics";
import { adminRouter } from "./routers/admin";
import { jobsRouter } from "./routers/jobs";
import { adminInvitationsRouter } from "./routers/adminInvitations";
import { webhooksRouter } from "./routers/webhooks";
import { jobIngestionRouter } from "./routers/jobIngestion";

export const appRouter = router({
  system: systemRouter,
  admin: adminRouter,
  adminInvitations: adminInvitationsRouter,
  webhooks: webhooksRouter,
  jobIngestion: jobIngestionRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),

    register: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(8),
          name: z.string().min(1).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          const { registerUser } = await import("./services/authService");
          await registerUser(input.email, input.password, input.name);

          // Auto-login after registration
          const { loginUser } = await import("./services/authService");
          const result = await loginUser(input.email, input.password);

          // Set session cookie
          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie(
            COOKIE_NAME,
            JSON.stringify(result.user),
            cookieOptions
          );

          return {
            success: true,
            user: result.user,
          };
        } catch (error) {
          throw new Error(
            error instanceof Error ? error.message : "Registration failed"
          );
        }
      }),

    login: publicProcedure
      .input(
        z.object({
          email: z.string().email(),
          password: z.string().min(1),
        })
      )
      .mutation(async ({ input, ctx }) => {
        try {
          const { loginUser } = await import("./services/authService");
          const result = await loginUser(input.email, input.password);

          // Set session cookie
          const cookieOptions = getSessionCookieOptions(ctx.req);
          ctx.res.cookie(
            COOKIE_NAME,
            JSON.stringify(result.user),
            cookieOptions
          );

          return {
            success: true,
            user: result.user,
          };
        } catch (error) {
          throw new Error(
            error instanceof Error ? error.message : "Login failed"
          );
        }
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Jobs router - Live JSearch API Integration + Database
  jobs: router({
    // Database jobs (legacy)
    list: publicProcedure
      .input(
        z.object({
          limit: z.number().default(10),
          offset: z.number().default(0),
        })
      )
      .query(({ input }) => db.getJobs(input.limit, input.offset)),
    getById: publicProcedure
      .input(z.number())
      .query(({ input }) => db.getJobById(input)),

    // Unified search endpoint - consolidates all search variants
    search: publicProcedure
      .input(
        z.object({
          query: z.string().optional(),
          location: z.string().optional(),
          remote: z.boolean().optional(),
          government: z.boolean().optional(),
          page: z.number().int().positive().default(1),
          limit: z.number().int().positive().default(10),
        })
      )
      .query(async ({ input }) => {
        try {
          let jobs: any[] = [];

          // Determine which search to perform based on filters
          if (input.government) {
            jobs = await searchGovernmentJobs();
          } else if (input.remote) {
            jobs = await searchRemoteJobs();
          } else if (input.location && !input.query) {
            jobs = await searchJobsByLocation(input.location);
          } else if (input.query && input.location) {
            jobs = await searchJobsByTitle(input.query, input.location);
          } else if (input.query) {
            jobs = await searchJobsByTitle(input.query);
          } else {
            jobs = await fetchAllSouthAfricanJobs(input.page);
          }

          return {
            success: true,
            data: jobs,
            count: jobs.length,
            page: input.page,
            limit: input.limit,
          };
        } catch (error) {
          return {
            success: false,
            data: [],
            count: 0,
            error: error instanceof Error ? error.message : "Unknown error",
          };
        }
      }),

    // Legacy JSearch API endpoints (deprecated - use search instead)
    searchAll: publicProcedure
      .input(
        z.object({
          page: z.number().int().positive().default(1),
        })
      )
      .query(async ({ input }) => {
        try {
          const jobs = await fetchAllSouthAfricanJobs(input.page);
          return {
            success: true,
            data: jobs,
            count: jobs.length,
          };
        } catch (error) {
          return {
            success: false,
            data: [],
            count: 0,
            error: error instanceof Error ? error.message : "Unknown error",
          };
        }
      }),

    searchByTitle: publicProcedure
      .input(
        z.object({
          title: z.string().min(1),
          location: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const jobs = await searchJobsByTitle(input.title, input.location);
          return {
            success: true,
            data: jobs,
            count: jobs.length,
          };
        } catch (error) {
          return {
            success: false,
            data: [],
            count: 0,
            error: error instanceof Error ? error.message : "Unknown error",
          };
        }
      }),

    searchByLocation: publicProcedure
      .input(
        z.object({
          location: z.string().min(1),
        })
      )
      .query(async ({ input }) => {
        try {
          const jobs = await searchJobsByLocation(input.location);
          return {
            success: true,
            data: jobs,
            count: jobs.length,
          };
        } catch (error) {
          return {
            success: false,
            data: [],
            count: 0,
            error: error instanceof Error ? error.message : "Unknown error",
          };
        }
      }),

    searchRemote: publicProcedure.query(async () => {
      try {
        const jobs = await searchRemoteJobs();
        return {
          success: true,
          data: jobs,
          count: jobs.length,
        };
      } catch (error) {
        return {
          success: false,
          data: [],
          count: 0,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),

    searchGovernment: publicProcedure.query(async () => {
      try {
        const jobs = await searchGovernmentJobs();
        return {
          success: true,
          data: jobs,
          count: jobs.length,
        };
      } catch (error) {
        return {
          success: false,
          data: [],
          count: 0,
          error: error instanceof Error ? error.message : "Unknown error",
        };
      }
    }),
  }),

  // Applications router
  applications: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserApplications(ctx.user.id)
    ),
    create: protectedProcedure
      .input(z.object({ jobId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const result = await db.createApplication({
          userId: ctx.user.id,
          jobId: input.jobId,
          status: "submitted",
          appliedAt: new Date(),
          submittedAt: new Date(),
        });
        await db.trackEvent(ctx.user.id, "apply", { jobId: input.jobId });
        return result;
      }),
    updateStatus: protectedProcedure
      .input(
        z.object({
          applicationId: z.number(),
          status: z.enum([
            "draft",
            "submitted",
            "reviewed",
            "rejected",
            "accepted",
          ]),
        })
      )
      .mutation(({ input }) =>
        db.updateApplicationStatus(input.applicationId, input.status)
      ),
  }),

  // Documents router
  documents: router({
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserDocuments(ctx.user.id)
    ),
    getByType: protectedProcedure
      .input(z.string())
      .query(({ ctx, input }) => db.getDocumentsByType(ctx.user.id, input)),
    upload: protectedProcedure
      .input(
        z.object({ type: z.string(), name: z.string(), fileUrl: z.string() })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createDocument({
          userId: ctx.user.id,
          type: input.type,
          name: input.name,
          fileUrl: input.fileUrl,
        });
      }),
  }),

  // Messages router
  messages: router({
    getConversation: protectedProcedure
      .input(z.number())
      .query(({ input }) => db.getConversationMessages(input)),
    send: protectedProcedure
      .input(
        z.object({
          conversationId: z.number(),
          content: z.string(),
          receiverId: z.number(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const result = await db.createMessage({
          conversationId: input.conversationId,
          senderId: ctx.user.id,
          receiverId: input.receiverId,
          content: input.content,
        });
        await db.trackEvent(ctx.user.id, "message_sent", {
          conversationId: input.conversationId,
        });
        return result;
      }),
    listConversations: protectedProcedure.query(({ ctx }) =>
      db.getUserConversations(ctx.user.id)
    ),
  }),

  // Analytics router - Job interaction tracking
  analytics: analyticsRouter,

  // AI Suggestions router
  suggestions: router({
    getJobMatches: protectedProcedure
      .input(z.object({ limit: z.number().default(5) }))
      .query(async ({ ctx, input }) => {
        return generateJobSuggestions(
          ctx.user.id,
          {
            name: ctx.user.name || undefined,
            location: ctx.user.location || undefined,
            idNumber: ctx.user.idNumber || undefined,
          },
          input.limit
        );
      }),
  }),

  // Sync router
  sync: router({
    syncQueue: protectedProcedure.mutation(({ ctx }) =>
      syncUserQueue(ctx.user.id)
    ),
  }),

  // Z83 router
  z83: router({
    generate: protectedProcedure
      .input(
        z.object({
          fullName: z.string(),
          idNumber: z.string(),
          dateOfBirth: z.string(),
          citizenship: z.string(),
          gender: z.string(),
          email: z.string(),
          phone: z.string(),
          address: z.string(),
          qualifications: z.array(z.string()),
          experience: z.string(),
          languages: z.array(z.string()),
          references: z.array(
            z.object({
              name: z.string(),
              position: z.string(),
              contact: z.string(),
            })
          ),
        })
      )
      .mutation(async ({ input }) => {
        const validation = validateZ83FormData(input);
        if (!validation.valid) {
          throw new Error(validation.errors.join(", "));
        }
        const pdfBuffer = await generateZ83PDF(input);
        return { success: true, size: pdfBuffer.length };
      }),
  }),

  // Bookmarks router
  bookmarks: router({
    create: protectedProcedure
      .input(
        z.object({
          jobId: z.string(),
          jobTitle: z.string(),
          employer: z.string().optional(),
          location: z.string().optional(),
          salary: z.string().optional(),
          jobUrl: z.string().optional(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createBookmark({
          userId: ctx.user.id,
          jobId: input.jobId,
          jobTitle: input.jobTitle,
          employer: input.employer,
          location: input.location,
          salary: input.salary,
          jobUrl: input.jobUrl,
          notes: input.notes,
        });
      }),
    delete: protectedProcedure
      .input(z.object({ jobId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        return db.deleteBookmark(ctx.user.id, input.jobId);
      }),
    list: protectedProcedure.query(({ ctx }) =>
      db.getUserBookmarks(ctx.user.id)
    ),
    isBookmarked: protectedProcedure
      .input(z.string())
      .query(async ({ ctx, input }) => {
        const bookmark = await db.getBookmark(ctx.user.id, input);
        return !!bookmark;
      }),
  }),

  // Feature flags router
  featureFlags: router({
    isEnabled: protectedProcedure
      .input(z.string())
      .query(({ ctx, input }) => db.isFeatureEnabled(input, ctx.user.id)),
    getAll: publicProcedure.query(() => db.getAllFeatureFlags()),
  }),

  // Scraper router - Admin endpoints for job ingestion
  scraper: router({
    ingestJobs: protectedProcedure.mutation(async ({ ctx }) => {
      // Only admins can trigger job ingestion
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin access required");
      }

      try {
        const { ingestJobs } = await import("./services/jobScraper");
        const result = await ingestJobs();
        return {
          success: true,
          ...result,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
          scraped: 0,
          deduplicated: 0,
          stored: 0,
        };
      }
    }),

    getStatus: protectedProcedure.query(async ({ ctx }) => {
      // Only admins can check scraper status
      if (ctx.user?.role !== "admin") {
        throw new Error("Unauthorized: Admin access required");
      }

      try {
        // Get recent jobs
        const recentJobs = await db.getJobs(100, 0);
        const jobsBySource = recentJobs.reduce(
          (acc: Record<string, number>, job: any) => {
            acc[job.source] = (acc[job.source] || 0) + 1;
            return acc;
          },
          {}
        );

        return {
          success: true,
          totalJobs: recentJobs.length,
          jobsBySource,
          lastUpdated: recentJobs[0]?.createdAt || null,
        };
      } catch (error) {
        return {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
          totalJobs: 0,
          jobsBySource: {},
        };
      }
    }),
  }),

  // Notifications router
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return db.getNotifications(ctx.user.id);
    }),

    listUnread: protectedProcedure.query(async ({ ctx }) => {
      return db.getUnreadNotifications(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          type: z.enum(["job_alert", "application_update", "message", "system"]),
          title: z.string(),
          content: z.string(),
          actionUrl: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return db.createNotification({
          userId: ctx.user.id,
          type: input.type,
          title: input.title,
          content: input.content,
          actionUrl: input.actionUrl,
          read: false,
        });
      }),

    markAsRead: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        return db.markNotificationAsRead(input.notificationId);
      }),

    markAllAsRead: protectedProcedure.mutation(async ({ ctx }) => {
      return db.markAllNotificationsAsRead(ctx.user.id);
    }),

    delete: protectedProcedure
      .input(z.object({ notificationId: z.number() }))
      .mutation(async ({ input }) => {
        return db.deleteNotification(input.notificationId);
      }),

    clearAll: protectedProcedure.mutation(async ({ ctx }) => {
      return db.clearAllNotifications(ctx.user.id);
    }),

    getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
      return db.getUnreadNotificationCount(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
