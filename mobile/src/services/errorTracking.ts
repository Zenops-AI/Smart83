import * as Sentry from '@sentry/react-native';
import { config, isProduction } from '../config/environment';

/**
 * Error Tracking Service (Sentry)
 * 
 * Features:
 * - Automatic crash reporting
 * - User context tracking
 * - Breadcrumb logging
 * - Performance monitoring
 * - Release tracking
 */

// Initialize Sentry
export const initializeErrorTracking = () => {
  if (!config.enableCrashReporting) {
    console.log('Error tracking disabled in this environment');
    return;
  }

  Sentry.init({
    dsn: process.env.SENTRY_DSN || 'https://your-sentry-dsn@sentry.io/project-id',
    environment: isProduction() ? 'production' : 'development',
    enabled: config.enableCrashReporting,
    
    // Performance monitoring
    tracesSampleRate: isProduction() ? 0.2 : 1.0, // 20% in prod, 100% in dev
    
    // Release tracking
    release: process.env.APP_VERSION || '1.0.0',
    
    // Attach stack traces
    attachStacktrace: true,
    
    // Before send hook - filter sensitive data
    beforeSend(event, hint) {
      // Remove sensitive data from event
      if (event.request) {
        delete event.request.cookies;
        delete event.request.headers;
      }
      
      // Filter out specific errors
      if (event.exception) {
        const error = hint.originalException;
        if (error instanceof Error) {
          // Ignore network errors in development
          if (!isProduction() && error.message.includes('Network')) {
            return null;
          }
        }
      }
      
      return event;
    },
  });
};

/**
 * Set user context for error tracking
 */
export const setUserContext = (userId: string, email?: string, name?: string) => {
  Sentry.setUser({
    id: userId,
    email,
    username: name,
  });
};

/**
 * Clear user context (on logout)
 */
export const clearUserContext = () => {
  Sentry.setUser(null);
};

/**
 * Log breadcrumb (for debugging)
 */
export const logBreadcrumb = (
  message: string,
  category: string = 'action',
  level: Sentry.SeverityLevel = 'info',
  data?: Record<string, any>
) => {
  Sentry.addBreadcrumb({
    message,
    category,
    level,
    data,
    timestamp: Date.now() / 1000,
  });
};

/**
 * Capture exception manually
 */
export const captureException = (
  error: Error,
  context?: Record<string, any>
) => {
  if (context) {
    Sentry.setContext('additional', context);
  }
  Sentry.captureException(error);
};

/**
 * Capture message (for non-error events)
 */
export const captureMessage = (
  message: string,
  level: Sentry.SeverityLevel = 'info',
  context?: Record<string, any>
) => {
  if (context) {
    Sentry.setContext('additional', context);
  }
  Sentry.captureMessage(message, level);
};

/**
 * Set custom tag
 */
export const setTag = (key: string, value: string) => {
  Sentry.setTag(key, value);
};

/**
 * Start performance transaction
 */
export const startTransaction = (name: string, op: string) => {
  // Note: startTransaction API may vary by Sentry version
  // Use startSpan in newer versions
  return Sentry.startSpan({ name, op }, () => {});
};

/**
 * Wrap component with error boundary
 */
export const withErrorBoundary = Sentry.withErrorBoundary;

/**
 * Wrap function with profiling
 */
export const withProfiler = Sentry.withProfiler;
