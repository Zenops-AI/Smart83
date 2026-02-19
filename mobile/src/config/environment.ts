/**
 * Environment Configuration
 * 
 * Manages API endpoints and environment-specific settings
 * Replace mock API URLs with real backend endpoints in production
 */

export type Environment = 'development' | 'staging' | 'production';

interface EnvironmentConfig {
  apiBaseUrl: string;
  apiTimeout: number;
  enableLogging: boolean;
  enableAnalytics: boolean;
  enableCrashReporting: boolean;
  maxRetries: number;
  retryDelay: number;
}

const ENV: Environment = (__DEV__ ? 'development' : 'production') as Environment;

const configs: Record<Environment, EnvironmentConfig> = {
  development: {
    apiBaseUrl: 'http://localhost:3000/api', // Local development server
    apiTimeout: 30000, // 30 seconds
    enableLogging: true,
    enableAnalytics: false,
    enableCrashReporting: false,
    maxRetries: 3,
    retryDelay: 1000,
  },
  staging: {
    apiBaseUrl: 'https://staging-api.smart83.app', // Staging server
    apiTimeout: 20000, // 20 seconds
    enableLogging: true,
    enableAnalytics: true,
    enableCrashReporting: true,
    maxRetries: 3,
    retryDelay: 1000,
  },
  production: {
    apiBaseUrl: 'https://api.smart83.app', // Production server
    apiTimeout: 15000, // 15 seconds
    enableLogging: false,
    enableAnalytics: true,
    enableCrashReporting: true,
    maxRetries: 5,
    retryDelay: 2000,
  },
};

export const config = configs[ENV];

/**
 * API Endpoints
 * 
 * TODO: Replace with real backend endpoints when available
 */
export const API_ENDPOINTS = {
  // Authentication
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  REFRESH_TOKEN: '/auth/refresh',
  LOGOUT: '/auth/logout',

  // Jobs
  JOB_FEED: '/jobs/feed',
  JOB_DETAIL: '/jobs/:id',
  JOB_SEARCH: '/jobs/search',

  // Applications
  SUBMIT_SWIPE: '/swipes',
  GET_APPLICATIONS: '/applications',
  GET_APPLICATION: '/applications/:id',
  WITHDRAW_APPLICATION: '/applications/:id/withdraw',

  // Profile
  GET_PROFILE: '/profile',
  UPDATE_PROFILE: '/profile',
  UPLOAD_DOCUMENT: '/profile/documents',
  DELETE_DOCUMENT: '/profile/documents/:id',

  // Documents
  GENERATE_Z83: '/documents/generate-z83',
  UPLOAD_FILE: '/documents/upload',
  GET_PRESIGNED_URL: '/documents/presigned-url',

  // Notifications
  REGISTER_PUSH_TOKEN: '/notifications/register',
  GET_NOTIFICATIONS: '/notifications',
  MARK_READ: '/notifications/:id/read',
};

/**
 * Build full API URL
 */
export const buildApiUrl = (endpoint: string, params?: Record<string, string>): string => {
  let url = `${config.apiBaseUrl}${endpoint}`;

  // Replace path parameters (e.g., :id)
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, value);
    });
  }

  return url;
};

/**
 * Check if running in development mode
 */
export const isDevelopment = (): boolean => ENV === 'development';

/**
 * Check if running in production mode
 */
export const isProduction = (): boolean => ENV === 'production';

/**
 * Get current environment name
 */
export const getEnvironment = (): Environment => ENV;
