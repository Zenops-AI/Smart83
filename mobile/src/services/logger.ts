import { config, isDevelopment } from '../config/environment';
import { captureException, captureMessage, logBreadcrumb } from './errorTracking';

/**
 * Centralized Logging Service
 * 
 * Features:
 * - Structured logging
 * - Log levels (debug, info, warn, error)
 * - Automatic Sentry integration
 * - Development vs Production modes
 */

export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

interface LogContext {
  [key: string]: any;
}

class Logger {
  private minLevel: LogLevel;

  constructor() {
    // In production, only log warnings and errors
    this.minLevel = isDevelopment() ? LogLevel.DEBUG : LogLevel.WARN;
  }

  /**
   * Debug log (development only)
   */
  debug(message: string, context?: LogContext) {
    if (this.minLevel > LogLevel.DEBUG) return;

    console.log(`[DEBUG] ${message}`, context || '');
    
    if (config.enableCrashReporting) {
      logBreadcrumb(message, 'debug', 'debug', context);
    }
  }

  /**
   * Info log
   */
  info(message: string, context?: LogContext) {
    if (this.minLevel > LogLevel.INFO) return;

    console.log(`[INFO] ${message}`, context || '');
    
    if (config.enableCrashReporting) {
      logBreadcrumb(message, 'info', 'info', context);
    }
  }

  /**
   * Warning log
   */
  warn(message: string, context?: LogContext) {
    if (this.minLevel > LogLevel.WARN) return;

    console.warn(`[WARN] ${message}`, context || '');
    
    if (config.enableCrashReporting) {
      logBreadcrumb(message, 'warning', 'warning', context);
      captureMessage(message, 'warning', context);
    }
  }

  /**
   * Error log
   */
  error(message: string, error?: Error, context?: LogContext) {
    console.error(`[ERROR] ${message}`, error || '', context || '');
    
    if (config.enableCrashReporting) {
      if (error) {
        captureException(error, { message, ...context });
      } else {
        captureMessage(message, 'error', context);
      }
    }
  }

  /**
   * Log API request
   */
  apiRequest(method: string, url: string, params?: any) {
    this.debug(`API Request: ${method} ${url}`, { params });
  }

  /**
   * Log API response
   */
  apiResponse(method: string, url: string, status: number, duration: number) {
    this.debug(`API Response: ${method} ${url} - ${status} (${duration}ms)`);
  }

  /**
   * Log API error
   */
  apiError(method: string, url: string, error: Error) {
    this.error(`API Error: ${method} ${url}`, error);
  }

  /**
   * Log user action
   */
  userAction(action: string, context?: LogContext) {
    this.info(`User Action: ${action}`, context);
  }

  /**
   * Log navigation
   */
  navigation(screen: string, params?: any) {
    this.debug(`Navigation: ${screen}`, { params });
  }

  /**
   * Log state change
   */
  stateChange(stateName: string, oldValue: any, newValue: any) {
    this.debug(`State Change: ${stateName}`, { oldValue, newValue });
  }
}

// Export singleton
export const logger = new Logger();
