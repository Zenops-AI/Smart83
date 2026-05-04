import crypto from 'crypto';
import { getDb } from '../db';
import { adminInvitations, users } from '../../drizzle/schema';
import { eq, and } from 'drizzle-orm';

let db: any;

const INVITATION_EXPIRY_HOURS = 24;
const TOKEN_LENGTH = 32;

export interface InvitationResponse {
  success: boolean;
  message?: string;
  error?: string;
  invitation?: {
    id: number;
    email: string;
    token: string;
    role: string;
    expiresAt: Date;
    createdAt: Date;
  };
}

export interface AcceptInvitationResponse {
  success: boolean;
  message?: string;
  error?: string;
  user?: {
    id: number;
    email: string;
    name: string | null;
    role: string;
  };
}

/**
 * Generate a secure random token for invitation
 */
function generateInvitationToken(): string {
  return crypto.randomBytes(TOKEN_LENGTH).toString('hex');
}

/**
 * Create an admin invitation
 */
export async function createAdminInvitation(
  founderUserId: number,
  email: string,
  role: 'admin' | 'founder' | 'employer' | 'government' = 'admin'
): Promise<InvitationResponse> {
  try {
    if (!db) db = await getDb();

    // Verify founder exists and has founder role
    const founder = await db.query.users.findFirst({
      where: eq(users.id, founderUserId),
    });

    if (!founder || founder.role !== 'founder') {
      return {
        success: false,
        error: 'Only founders can create admin invitations',
      };
    }

    // Check if email already exists
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      return {
        success: false,
        error: 'User with this email already exists',
      };
    }

    // Check if invitation already exists for this email
    const existingInvitation = await db.query.adminInvitations.findFirst({
      where: and(
        eq(adminInvitations.email, email),
        (adminInvitations.acceptedAt as any).isNull()
      ),
    });

    if (existingInvitation) {
      return {
        success: false,
        error: 'Invitation already sent to this email',
      };
    }

    // Generate token and calculate expiry
    const token = generateInvitationToken();
    const expiresAt = new Date(Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000);

    // Create invitation
    const result = await db.insert(adminInvitations).values({
      email,
      token,
      invitedBy: founderUserId,
      role,
      expiresAt,
    });

    const invitationId = result[0].insertId as number;

    // Get created invitation
    const invitation = await db.query.adminInvitations.findFirst({
      where: eq(adminInvitations.id, invitationId),
    });

    if (!invitation) {
      return {
        success: false,
        error: 'Failed to create invitation',
      };
    }

    return {
      success: true,
      message: `Invitation sent to ${email}`,
      invitation: {
        id: invitation.id,
        email: invitation.email,
        token: invitation.token,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
        createdAt: invitation.createdAt,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to create invitation',
    };
  }
}

/**
 * Verify and get invitation details
 */
export async function getInvitation(token: string): Promise<InvitationResponse> {
  try {
    if (!db) db = await getDb();

    const invitation = await db.query.adminInvitations.findFirst({
      where: eq(adminInvitations.token, token),
    });

    if (!invitation) {
      return {
        success: false,
        error: 'Invitation not found',
      };
    }

    // Check if invitation has expired
    if (invitation.expiresAt && new Date() > new Date(invitation.expiresAt)) {
      return {
        success: false,
        error: 'Invitation has expired',
      };
    }

    // Check if invitation has already been accepted
    if (invitation.acceptedAt) {
      return {
        success: false,
        error: 'Invitation has already been accepted',
      };
    }

    return {
      success: true,
      invitation: {
        id: invitation.id,
        email: invitation.email,
        token: invitation.token,
        role: invitation.role,
        expiresAt: invitation.expiresAt,
        createdAt: invitation.createdAt,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get invitation',
    };
  }
}

/**
 * Accept invitation and create user account
 */
export async function acceptInvitation(
  token: string,
  password: string,
  name: string
): Promise<AcceptInvitationResponse> {
  try {
    if (!db) db = await getDb();

    // Get invitation
    const invitation = await db.query.adminInvitations.findFirst({
      where: eq(adminInvitations.token, token),
    });

    if (!invitation) {
      return {
        success: false,
        error: 'Invitation not found',
      };
    }

    // Check if invitation has expired
    if (invitation.expiresAt && new Date() > new Date(invitation.expiresAt)) {
      return {
        success: false,
        error: 'Invitation has expired',
      };
    }

    // Check if invitation has already been accepted
    if (invitation.acceptedAt) {
      return {
        success: false,
        error: 'Invitation has already been accepted',
      };
    }

    // Import here to avoid circular dependencies
    const { hashPassword } = await import('./jwtAuthService');

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user account
    const userResult = await db.insert(users).values({
      email: invitation.email,
      name,
      passwordHash,
      loginMethod: 'email',
      role: invitation.role,
    });

    const userId = userResult[0].insertId as number;

    // Get created user
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });

    if (!user) {
      return {
        success: false,
        error: 'Failed to create user account',
      };
    }

    // Mark invitation as accepted
    await db
      .update(adminInvitations)
      .set({ acceptedAt: new Date() })
      .where(eq(adminInvitations.id, invitation.id));

    return {
      success: true,
      message: `Account created successfully for ${invitation.email}`,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to accept invitation',
    };
  }
}

/**
 * Resend invitation (create new token, expire old one)
 */
export async function resendInvitation(
  founderUserId: number,
  email: string
): Promise<InvitationResponse> {
  try {
    if (!db) db = await getDb();

    // Verify founder exists and has founder role
    const founder = await db.query.users.findFirst({
      where: eq(users.id, founderUserId),
    });

    if (!founder || founder.role !== 'founder') {
      return {
        success: false,
        error: 'Only founders can resend invitations',
      };
    }

    // Find existing invitation
    const existingInvitation = await db.query.adminInvitations.findFirst({
      where: and(
        eq(adminInvitations.email, email),
        (adminInvitations.acceptedAt as any).isNull()
      ),
    });

    if (!existingInvitation) {
      return {
        success: false,
        error: 'No pending invitation found for this email',
      };
    }

    // Generate new token
    const newToken = generateInvitationToken();
    const expiresAt = new Date(Date.now() + INVITATION_EXPIRY_HOURS * 60 * 60 * 1000);

    // Update invitation with new token
    await db
      .update(adminInvitations)
      .set({ token: newToken, expiresAt })
      .where(eq(adminInvitations.id, existingInvitation.id));

    return {
      success: true,
      message: `Invitation resent to ${email}`,
      invitation: {
        id: existingInvitation.id,
        email: existingInvitation.email,
        token: newToken,
        role: existingInvitation.role,
        expiresAt,
        createdAt: existingInvitation.createdAt,
      },
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to resend invitation',
    };
  }
}

/**
 * List pending invitations (for founder)
 */
export async function listPendingInvitations(
  founderUserId: number
): Promise<{
  success: boolean;
  invitations?: any[];
  error?: string;
}> {
  try {
    if (!db) db = await getDb();

    // Verify founder exists
    const founder = await db.query.users.findFirst({
      where: eq(users.id, founderUserId),
    });

    if (!founder || founder.role !== 'founder') {
      return {
        success: false,
        error: 'Only founders can view invitations',
      };
    }

    // Get pending invitations
    const invitations = await db.query.adminInvitations.findMany({
      where: and(
        eq(adminInvitations.invitedBy, founderUserId),
        (adminInvitations.acceptedAt as any).isNull()
      ),
    });

    return {
      success: true,
      invitations: invitations.map((inv: any) => ({
        id: inv.id,
        email: inv.email,
        role: inv.role,
        expiresAt: inv.expiresAt,
        createdAt: inv.createdAt,
      })),
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to list invitations',
    };
  }
}

/**
 * Cancel invitation
 */
export async function cancelInvitation(
  founderUserId: number,
  invitationId: number
): Promise<{
  success: boolean;
  message?: string;
  error?: string;
}> {
  try {
    if (!db) db = await getDb();

    // Verify founder exists
    const founder = await db.query.users.findFirst({
      where: eq(users.id, founderUserId),
    });

    if (!founder || founder.role !== 'founder') {
      return {
        success: false,
        error: 'Only founders can cancel invitations',
      };
    }

    // Get invitation
    const invitation = await db.query.adminInvitations.findFirst({
      where: eq(adminInvitations.id, invitationId),
    });

    if (!invitation) {
      return {
        success: false,
        error: 'Invitation not found',
      };
    }

    if (invitation.invitedBy !== founderUserId) {
      return {
        success: false,
        error: 'You can only cancel your own invitations',
      };
    }

    // Delete invitation
    await db.delete(adminInvitations).where(eq(adminInvitations.id, invitationId));

    return {
      success: true,
      message: 'Invitation cancelled',
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to cancel invitation',
    };
  }
}
