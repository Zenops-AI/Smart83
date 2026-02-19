import { AccessibilityInfo } from 'react-native';

/**
 * Accessibility Utilities
 * 
 * Ensures app is accessible to users with disabilities:
 * - Screen reader support
 * - Keyboard navigation
 * - Color contrast
 * - Text sizing
 */

/**
 * Announce message to screen readers
 */
export const announceForAccessibility = async (message: string) => {
  try {
    await AccessibilityInfo.announceForAccessibility(message);
  } catch (error) {
    console.error('Failed to announce for accessibility:', error);
  }
};

/**
 * Check if screen reader is enabled
 */
export const isScreenReaderEnabled = async (): Promise<boolean> => {
  try {
    return await AccessibilityInfo.isScreenReaderEnabled();
  } catch (error) {
    console.error('Failed to check screen reader status:', error);
    return false;
  }
};

/**
 * Check if bold text is enabled
 */
export const isBoldTextEnabled = async (): Promise<boolean> => {
  try {
    return await AccessibilityInfo.isBoldTextEnabled();
  } catch (error) {
    console.error('Failed to check bold text status:', error);
    return false;
  }
};

/**
 * Check if reduce motion is enabled
 */
export const isReduceMotionEnabled = async (): Promise<boolean> => {
  try {
    return await AccessibilityInfo.isReduceMotionEnabled();
  } catch (error) {
    console.error('Failed to check reduce motion status:', error);
    return false;
  }
};

/**
 * Accessibility labels for common actions
 */
export const A11yLabels = {
  // Navigation
  BACK_BUTTON: 'Go back',
  MENU_BUTTON: 'Open menu',
  CLOSE_BUTTON: 'Close',
  SETTINGS_BUTTON: 'Open settings',

  // Jobs
  SWIPE_RIGHT: 'Swipe right to apply for this job',
  SWIPE_LEFT: 'Swipe left to dismiss this job',
  FLIP_CARD: 'Double tap to see job requirements',
  JOB_CARD: 'Job card',

  // Applications
  APPLICATION_ITEM: 'Application',
  APPLICATION_STATUS: 'Application status',

  // Profile
  PROFILE_PICTURE: 'Profile picture',
  UPLOAD_DOCUMENT: 'Upload document',
  DELETE_DOCUMENT: 'Delete document',

  // Forms
  REQUIRED_FIELD: 'Required field',
  ERROR_MESSAGE: 'Error message',
  SUCCESS_MESSAGE: 'Success message',

  // Buttons
  SUBMIT: 'Submit',
  CANCEL: 'Cancel',
  SAVE: 'Save changes',
  DELETE: 'Delete',
  CONFIRM: 'Confirm',

  // Notifications
  NOTIFICATION_BADGE: 'Notifications',
  UNREAD_NOTIFICATION: 'Unread notification',
};

/**
 * Accessibility hints for common interactions
 */
export const A11yHints = {
  DOUBLE_TAP: 'Double tap to activate',
  SWIPE: 'Swipe to navigate',
  LONG_PRESS: 'Long press for more options',
  DOUBLE_TAP_AND_HOLD: 'Double tap and hold to activate',
};

/**
 * Format number for screen readers
 */
export const formatNumberForA11y = (num: number): string => {
  return num.toLocaleString();
};

/**
 * Format currency for screen readers
 */
export const formatCurrencyForA11y = (amount: number, currency: string = 'ZAR'): string => {
  const formatted = new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency,
  }).format(amount);
  return formatted;
};

/**
 * Format date for screen readers
 */
export const formatDateForA11y = (date: Date | string): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('en-ZA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Create accessible error message
 */
export const createA11yErrorMessage = (fieldName: string, errorMessage: string): string => {
  return `Error in ${fieldName}: ${errorMessage}`;
};

/**
 * Create accessible success message
 */
export const createA11ySuccessMessage = (action: string): string => {
  return `${action} completed successfully`;
};

/**
 * Minimum touch target size (48x48 points for accessibility)
 */
export const MIN_TOUCH_TARGET_SIZE = 48;

/**
 * Minimum font size for readability
 */
export const MIN_FONT_SIZE = 14;

/**
 * Color contrast ratios for WCAG compliance
 */
export const WCAG_CONTRAST = {
  AA: 4.5, // Normal text
  AAA: 7, // Enhanced contrast
  AA_LARGE: 3, // Large text (18pt+)
  AAA_LARGE: 4.5, // Large text (18pt+)
};
