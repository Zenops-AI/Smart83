import { config } from '../config/environment';

/**
 * Analytics Service
 * 
 * Tracks user behavior and app usage
 * 
 * TODO: Integrate with Mixpanel, Amplitude, or Firebase Analytics
 * For now, this is a placeholder that logs events
 */

interface EventProperties {
  [key: string]: string | number | boolean | undefined;
}

interface UserProperties {
  userId?: string;
  email?: string;
  name?: string;
  profileComplete?: number;
  [key: string]: any;
}

class AnalyticsService {
  private userId: string | null = null;
  private userProperties: UserProperties = {};

  /**
   * Initialize analytics
   */
  initialize() {
    if (!config.enableAnalytics) {
      console.log('Analytics disabled in this environment');
      return;
    }

    // TODO: Initialize Mixpanel/Amplitude
    console.log('Analytics initialized');
  }

  /**
   * Identify user
   */
  identify(userId: string, properties?: UserProperties) {
    this.userId = userId;
    this.userProperties = { ...this.userProperties, ...properties };

    if (config.enableLogging) {
      console.log('[Analytics] Identify:', userId, properties);
    }

    // TODO: Call Mixpanel/Amplitude identify
  }

  /**
   * Track event
   */
  track(eventName: string, properties?: EventProperties) {
    if (!config.enableAnalytics) return;

    const eventData = {
      event: eventName,
      properties: {
        ...properties,
        userId: this.userId,
        timestamp: new Date().toISOString(),
      },
    };

    if (config.enableLogging) {
      console.log('[Analytics] Track:', eventData);
    }

    // TODO: Call Mixpanel/Amplitude track
  }

  /**
   * Track screen view
   */
  screen(screenName: string, properties?: EventProperties) {
    this.track('Screen Viewed', {
      screen: screenName,
      ...properties,
    });
  }

  /**
   * Set user properties
   */
  setUserProperties(properties: UserProperties) {
    this.userProperties = { ...this.userProperties, ...properties };

    if (config.enableLogging) {
      console.log('[Analytics] Set User Properties:', properties);
    }

    // TODO: Call Mixpanel/Amplitude setUserProperties
  }

  /**
   * Increment user property
   */
  increment(property: string, value: number = 1) {
    if (config.enableLogging) {
      console.log('[Analytics] Increment:', property, value);
    }

    // TODO: Call Mixpanel/Amplitude increment
  }

  /**
   * Reset analytics (on logout)
   */
  reset() {
    this.userId = null;
    this.userProperties = {};

    if (config.enableLogging) {
      console.log('[Analytics] Reset');
    }

    // TODO: Call Mixpanel/Amplitude reset
  }
}

// Export singleton
export const analytics = new AnalyticsService();

/**
 * Predefined event names for consistency
 */
export const AnalyticsEvents = {
  // Authentication
  USER_LOGGED_IN: 'User Logged In',
  USER_REGISTERED: 'User Registered',
  USER_LOGGED_OUT: 'User Logged Out',
  BIOMETRIC_AUTH_ENABLED: 'Biometric Auth Enabled',
  BIOMETRIC_AUTH_DISABLED: 'Biometric Auth Disabled',

  // Jobs
  JOB_VIEWED: 'Job Viewed',
  JOB_SWIPED_RIGHT: 'Job Swiped Right (Apply)',
  JOB_SWIPED_LEFT: 'Job Swiped Left (Dismiss)',
  JOB_CARD_FLIPPED: 'Job Card Flipped',
  JOB_SEARCH_PERFORMED: 'Job Search Performed',
  JOB_FILTERS_APPLIED: 'Job Filters Applied',

  // Applications
  APPLICATION_SUBMITTED: 'Application Submitted',
  APPLICATION_VIEWED: 'Application Viewed',
  APPLICATION_WITHDRAWN: 'Application Withdrawn',

  // Profile
  PROFILE_UPDATED: 'Profile Updated',
  DOCUMENT_UPLOADED: 'Document Uploaded',
  DOCUMENT_DELETED: 'Document Deleted',
  Z83_GENERATED: 'Z83 Form Generated',

  // Onboarding
  ONBOARDING_STARTED: 'Onboarding Started',
  ONBOARDING_COMPLETED: 'Onboarding Completed',
  ONBOARDING_SKIPPED: 'Onboarding Skipped',

  // Settings
  NOTIFICATIONS_ENABLED: 'Notifications Enabled',
  NOTIFICATIONS_DISABLED: 'Notifications Disabled',
  ACCOUNT_DELETED: 'Account Deleted',

  // Errors
  ERROR_OCCURRED: 'Error Occurred',
  SYNC_FAILED: 'Sync Failed',
  API_ERROR: 'API Error',
};
