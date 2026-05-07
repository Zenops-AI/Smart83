/**
 * Mock Authentication Service
 * Uses localStorage for temporary data persistence
 * Will be replaced with real API calls once backend is ready
 */

export interface MockUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  success: boolean;
  user?: MockUser;
  tokens?: AuthTokens;
  error?: string;
}

const MOCK_USERS_KEY = 'mock_users';
const MOCK_CURRENT_USER_KEY = 'mock_current_user';
const MOCK_TOKENS_KEY = 'mock_tokens';

/**
 * Get all mock users from localStorage
 */
function getMockUsers(): Record<string, MockUser> {
  const stored = localStorage.getItem(MOCK_USERS_KEY);
  if (!stored) {
    // Initialize with a demo user
    const demoUsers = {
      'demo@example.com': {
        id: 'user_demo_001',
        email: 'demo@example.com',
        firstName: 'Demo',
        lastName: 'User',
        createdAt: new Date('2024-01-01'),
      },
    };
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(demoUsers));
    return demoUsers;
  }
  return JSON.parse(stored);
}

/**
 * Save mock users to localStorage
 */
function saveMockUsers(users: Record<string, MockUser>) {
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
}

/**
 * Generate mock JWT token
 */
function generateMockToken(): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: Math.random().toString(36).substr(2, 9),
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
    })
  );
  const signature = btoa('mock_signature');
  return `${header}.${payload}.${signature}`;
}

/**
 * Register a new user
 */
export async function mockRegister(
  email: string,
  password: string,
  firstName: string,
  lastName: string
): Promise<AuthResponse> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 1000));

  // Validation
  if (!email.includes('@')) {
    return { success: false, error: 'Invalid email format' };
  }
  if (password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters' };
  }
  if (!firstName || !lastName) {
    return { success: false, error: 'First name and last name are required' };
  }

  const users = getMockUsers();

  // Check if user already exists
  if (users[email]) {
    return { success: false, error: 'Email already registered' };
  }

  // Create new user
  const newUser: MockUser = {
    id: `user_${Date.now()}`,
    email,
    firstName,
    lastName,
    createdAt: new Date(),
  };

  users[email] = newUser;
  saveMockUsers(users);

  // Generate tokens
  const tokens: AuthTokens = {
    accessToken: generateMockToken(),
    refreshToken: generateMockToken(),
  };

  // Store current user and tokens
  localStorage.setItem(MOCK_CURRENT_USER_KEY, JSON.stringify(newUser));
  localStorage.setItem(MOCK_TOKENS_KEY, JSON.stringify(tokens));

  return {
    success: true,
    user: newUser,
    tokens,
  };
}

/**
 * Login user
 */
export async function mockLogin(
  email: string,
  password: string
): Promise<AuthResponse> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 1000));

  // Validation
  if (!email.includes('@')) {
    return { success: false, error: 'Invalid email format' };
  }
  if (password.length < 6) {
    return { success: false, error: 'Invalid credentials' };
  }

  const users = getMockUsers();
  const user = users[email];

  if (!user) {
    return { success: false, error: 'User not found' };
  }

  // In a real app, we'd verify the password hash
  // For mock, we just check it exists
  if (!password) {
    return { success: false, error: 'Invalid credentials' };
  }

  // Generate tokens
  const tokens: AuthTokens = {
    accessToken: generateMockToken(),
    refreshToken: generateMockToken(),
  };

  // Store current user and tokens
  localStorage.setItem(MOCK_CURRENT_USER_KEY, JSON.stringify(user));
  localStorage.setItem(MOCK_TOKENS_KEY, JSON.stringify(tokens));

  return {
    success: true,
    user,
    tokens,
  };
}

/**
 * Logout user
 */
export async function mockLogout(): Promise<AuthResponse> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 500));

  localStorage.removeItem(MOCK_CURRENT_USER_KEY);
  localStorage.removeItem(MOCK_TOKENS_KEY);

  return { success: true };
}

/**
 * Get current user
 */
export function mockGetCurrentUser(): MockUser | null {
  const stored = localStorage.getItem(MOCK_CURRENT_USER_KEY);
  if (!stored) return null;
  return JSON.parse(stored);
}

/**
 * Get current tokens
 */
export function mockGetTokens(): AuthTokens | null {
  const stored = localStorage.getItem(MOCK_TOKENS_KEY);
  if (!stored) return null;
  return JSON.parse(stored);
}

/**
 * Check if user is authenticated
 */
export function mockIsAuthenticated(): boolean {
  return mockGetCurrentUser() !== null;
}

/**
 * Refresh tokens
 */
export async function mockRefreshTokens(): Promise<AuthResponse> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 500));

  const user = mockGetCurrentUser();
  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  const tokens: AuthTokens = {
    accessToken: generateMockToken(),
    refreshToken: generateMockToken(),
  };

  localStorage.setItem(MOCK_TOKENS_KEY, JSON.stringify(tokens));

  return {
    success: true,
    user,
    tokens,
  };
}

/**
 * Request password reset
 */
export async function mockRequestPasswordReset(
  email: string
): Promise<AuthResponse> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 1000));

  const users = getMockUsers();
  if (!users[email]) {
    // For security, don't reveal if email exists
    return { success: true };
  }

  // In a real app, send email with reset link
  console.log(`[MOCK] Password reset email sent to ${email}`);

  return { success: true };
}

/**
 * Reset password
 */
export async function mockResetPassword(
  email: string,
  newPassword: string
): Promise<AuthResponse> {
  // Simulate API delay
  await new Promise((r) => setTimeout(r, 1000));

  if (newPassword.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters' };
  }

  const users = getMockUsers();
  const user = users[email];

  if (!user) {
    return { success: false, error: 'User not found' };
  }

  // In a real app, we'd hash and store the new password
  console.log(`[MOCK] Password reset for ${email}`);

  return { success: true };
}
