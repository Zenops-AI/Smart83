import { router, publicProcedure, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  registerUser,
  loginUser,
  refreshAccessToken,
  createFounderAccount,
} from "../services/jwtAuthService";

export const authRouter = router({
  // Register new user
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8, "Password must be at least 8 characters"),
        name: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      return registerUser(input.email, input.password, input.name);
    }),

  // Login user
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      return loginUser(input.email, input.password);
    }),

  // Refresh access token
  refresh: publicProcedure
    .input(
      z.object({
        refreshToken: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return refreshAccessToken(input.refreshToken);
    }),

  // Get current user
  me: protectedProcedure.query(({ ctx }) => {
    return {
      success: true,
      user: ctx.user,
    };
  }),

  // Create founder account (requires existing founder auth)
  createFounder: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        password: z.string().min(8),
        name: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Only founders can create other founders
      if (ctx.user?.role !== "founder") {
        throw new Error("Unauthorized: Only founders can create founder accounts");
      }

      return createFounderAccount(input.email, input.password, input.name);
    }),

  // Logout (client-side, just returns success)
  logout: protectedProcedure.mutation(() => {
    return {
      success: true,
      message: "Logged out successfully",
    };
  }),
});
