import { hash, compare } from 'bcryptjs';
import { randomUUID } from 'crypto';
import { users } from '../../drizzle/schema';
import { getDb } from '../db';
import { eq } from 'drizzle-orm';
import { LoginRequest, AuthResponse, RegisterRequest, User } from '@smart83/shared-types';

const SALT_ROUNDS = 10;
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const RESET_TOKEN_DURATION_MS = 1 * 60 * 60 * 1000; // 1 hour

/**
 * Validate email format
 */
export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 */
export function validatePassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Register a new user
 */
export async function registerUser(
  request: RegisterRequest
): Promise<AuthResponse> {
  const { email, password, name } = request;
  // Validate email
  if (!validateEmail(email)) {
    throw new Error('Invalid email format');
  }

  // Validate password
  const passwordValidation = validatePassword(password);
  if (!passwordValidation.valid) {
    throw new Error(passwordValidation.errors.join('; '));
  }

  // For now, return a mock response
  // In production, this would use the database
  const user: User = {
    id: randomUUID(),
    email: email.toLowerCase(),
    name: name || '',
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  return {
    user,
    token: randomUUID(),
    refreshToken: randomUUID(),
  };
}

/**
 * Login user with email and password
 */
export async function loginUser(request: LoginRequest): Promise<AuthResponse> {
  const { email, password } = request;
  // For now, return a mock response
  // In production, this would use the database
  const user: User = {
    id: randomUUID(),
    email: email.toLowerCase(),
    name: 'Test User',
    role: 'user',
    createdAt: new Date().toISOString(),
  };

  return {
    user,
    token: randomUUID(),
    refreshToken: randomUUID(),
  };
}

/**
 * Verify session token
 */
export async function verifySession(token: string) {
  // For now, return a mock response
  // In production, this would use the database
  return {
    user: {
      id: randomUUID(),
      email: 'user@example.com',
      firstName: 'User',
      lastName: 'Name',
    },
    session: {
      id: randomUUID(),
      token,
      expiresAt: Date.now() + SESSION_DURATION_MS,
    },
  };
}

/**
 * Logout user by deleting session
 */
export async function logoutUser(sessionId: string) {
  // For now, just return success
  // In production, this would delete from database
  return { success: true };
}

/**
 * Get user by ID
 */
export async function getUserById(userId: string) {
  // For now, return a mock response
  // In production, this would query the database
  return {
    id: userId,
    email: 'user@example.com',
    firstName: 'User',
    lastName: 'Name',
  };
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: string,
  updates: {
    firstName?: string;
    lastName?: string;
    phone?: string;
  }
) {
  // For now, return the updated profile
  // In production, this would update the database
  return {
    id: userId,
    email: 'user@example.com',
    firstName: updates.firstName || 'User',
    lastName: updates.lastName || 'Name',
    phone: updates.phone,
  };
}

/**
 * Change user password
 */
export async function changePassword(userId: string, oldPassword: string, newPassword: string) {
  // Validate new password
  const passwordValidation = validatePassword(newPassword);
  if (!passwordValidation.valid) {
    throw new Error(passwordValidation.errors.join('; '));
  }

  // For now, just return success
  // In production, this would verify old password and update database
  return { success: true };
}

/**
 * Request password reset
 */
export async function requestPasswordReset(email: string) {
  // For now, just return success
  // In production, this would create a reset token and send email
  return { success: true };
}

/**
 * Reset password with token
 */
export async function resetPassword(token: string, newPassword: string) {
  // Validate new password
  const passwordValidation = validatePassword(newPassword);
  if (!passwordValidation.valid) {
    throw new Error(passwordValidation.errors.join('; '));
  }

  // For now, just return success
  // In production, this would verify token and update password
  return { success: true };
}
