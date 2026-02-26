/**
 * App Constants & Configuration
 * 
 * Centralized place for all app-wide constants
 */

// App Information
export const APP_NAME = 'Smart83';
export const APP_VERSION = '1.0.0';
export const APP_BUILD_NUMBER = 1;
export const APP_DESCRIPTION = 'Find & Apply to Government Jobs Instantly';

// URLs
export const SUPPORT_URL = 'https://smart83.app/support';
export const PRIVACY_POLICY_URL = 'https://smart83.app/privacy';
export const TERMS_OF_SERVICE_URL = 'https://smart83.app/terms';
export const WEBSITE_URL = 'https://smart83.app';
export const DEVELOPER_URL = 'https://zenops.ai';

// Contact
export const SUPPORT_EMAIL = 'support@smart83.app';
export const DEVELOPER_EMAIL = 'dev@zenops.ai';

// Timeouts (in milliseconds)
export const API_TIMEOUT = 15000; // 15 seconds
export const NETWORK_TIMEOUT = 10000; // 10 seconds
export const SYNC_INTERVAL = 10000; // 10 seconds
export const DEBOUNCE_DELAY = 300; // 300ms
export const THROTTLE_DELAY = 500; // 500ms

// Retry Configuration
export const MAX_RETRIES = 5;
export const RETRY_DELAY = 2000; // 2 seconds
export const RETRY_MULTIPLIER = 1.5; // Exponential backoff

// Pagination
export const PAGE_SIZE = 20;
export const INITIAL_PAGE = 1;

// Form Validation
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 100;
export const MIN_PHONE_LENGTH = 10;
export const MAX_PHONE_LENGTH = 15;

// File Upload
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_FILE_TYPES = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
export const MAX_DOCUMENTS = 10;

// Cache Configuration
export const CACHE_DURATION = 3600000; // 1 hour
export const CACHE_MAX_SIZE = 50 * 1024 * 1024; // 50MB

// Animation Durations (in milliseconds)
export const ANIMATION_DURATION_SHORT = 200;
export const ANIMATION_DURATION_MEDIUM = 400;
export const ANIMATION_DURATION_LONG = 600;

// Gesture Configuration
export const SWIPE_THRESHOLD = 50; // pixels
export const SWIPE_VELOCITY_THRESHOLD = 0.5;

// Accessibility
export const MIN_TOUCH_TARGET_SIZE = 48; // points
export const MIN_FONT_SIZE = 14; // points
export const MIN_COLOR_CONTRAST = 4.5; // WCAG AA

// Feature Flags
export const ENABLE_ANALYTICS = true;
export const ENABLE_CRASH_REPORTING = true;
export const ENABLE_BIOMETRIC_AUTH = true;
export const ENABLE_OFFLINE_MODE = true;

// South Africa Specific
export const COUNTRY_CODE = 'ZA';
export const CURRENCY = 'ZAR';
export const CURRENCY_SYMBOL = 'R';
export const TIMEZONE = 'Africa/Johannesburg';
export const DATE_FORMAT = 'dd/MM/yyyy';
export const TIME_FORMAT = 'HH:mm';

// Job-related
export const SALARY_MIN = 0;
export const SALARY_MAX = 1000000; // 1 million ZAR
export const CLOSING_DATE_DAYS = 30; // Default closing date

// Application Status
export const APPLICATION_STATUS = {
  SUBMITTED: 'Submitted',
  VIEWED: 'Viewed',
  SHORTLISTED: 'Shortlisted',
  INTERVIEWED: 'Interviewed',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
  ACCEPTED: 'Accepted',
} as const;

// Document Types
export const DOCUMENT_TYPES = {
  CV: 'CV/Resume',
  ID_COPY: 'ID Copy',
  QUALIFICATIONS: 'Qualifications',
  CERTIFICATE: 'Certificate',
  REFERENCE: 'Reference Letter',
  OTHER: 'Other',
} as const;

// Provinces (South Africa)
export const PROVINCES = [
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'Northern Cape',
  'North West',
  'Western Cape',
] as const;

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'Unauthorized. Please login again.',
  FORBIDDEN: 'You don\'t have permission to access this.',
  NOT_FOUND: 'Not found.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNKNOWN_ERROR: 'An unknown error occurred. Please try again.',
  OFFLINE: 'You are offline. Changes will sync when connected.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Welcome back!',
  REGISTER_SUCCESS: 'Account created successfully.',
  PROFILE_UPDATED: 'Profile updated successfully.',
  APPLICATION_SUBMITTED: 'Application submitted successfully.',
  DOCUMENT_UPLOADED: 'Document uploaded successfully.',
  Z83_GENERATED: 'Z83 form generated successfully.',
} as const;

// Regular Expressions
export const REGEX = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE: /^(\+27|0)[1-9]\d{8}$/,
  SA_ID: /^\d{13}$/,
  STRONG_PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  URL: /^https?:\/\/.+/,
} as const;

// Limits
export const LIMITS = {
  MAX_SEARCH_RESULTS: 100,
  MAX_APPLICATIONS_PER_DAY: 50,
  MAX_PROFILE_UPDATES_PER_HOUR: 10,
  MAX_DOCUMENT_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_DOCUMENTS_PER_USER: 10,
} as const;

// Default Values
export const DEFAULTS = {
  LANGUAGE: 'en',
  THEME: 'light',
  NOTIFICATIONS_ENABLED: true,
  BIOMETRIC_ENABLED: false,
  PAGE_SIZE: 20,
  SYNC_INTERVAL: 10000,
} as const;
