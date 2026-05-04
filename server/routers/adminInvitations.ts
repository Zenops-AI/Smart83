import { router, protectedProcedure, publicProcedure } from "../_core/trpc";
import { z } from "zod";
import {
  createAdminInvitation,
  getInvitation,
  acceptInvitation,
  resendInvitation,
  listPendingInvitations,
  cancelInvitation,
} from "../services/adminInvitationService";

export const adminInvitationsRouter = router({
  // Create invitation (founder only)
  create: protectedProcedure
    .input(
      z.object({
        email: z.string().email(),
        role: z.enum(["admin", "founder", "employer", "government"]).default("admin"),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "founder") {
        throw new Error("Only founders can create invitations");
      }

      return createAdminInvitation(ctx.user.id, input.email, input.role);
    }),

  // Get invitation details (public, for accepting)
  get: publicProcedure
    .input(z.object({ token: z.string() }))
    .query(async ({ input }) => {
      return getInvitation(input.token);
    }),

  // Accept invitation and create account
  accept: publicProcedure
    .input(
      z.object({
        token: z.string(),
        password: z.string().min(8),
        name: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      return acceptInvitation(input.token, input.password, input.name);
    }),

  // Resend invitation (founder only)
  resend: protectedProcedure
    .input(z.object({ email: z.string().email() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "founder") {
        throw new Error("Only founders can resend invitations");
      }

      return resendInvitation(ctx.user.id, input.email);
    }),

  // List pending invitations (founder only)
  listPending: protectedProcedure.query(async ({ ctx }) => {
    if (ctx.user?.role !== "founder") {
      throw new Error("Only founders can view invitations");
    }

    return listPendingInvitations(ctx.user.id);
  }),

  // Cancel invitation (founder only)
  cancel: protectedProcedure
    .input(z.object({ invitationId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      if (ctx.user?.role !== "founder") {
        throw new Error("Only founders can cancel invitations");
      }

      return cancelInvitation(ctx.user.id, input.invitationId);
    }),
});
