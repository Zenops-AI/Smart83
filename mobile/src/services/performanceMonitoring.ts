import { InteractionManager } from 'react-native';
import { config } from '../config/environment';

/**
 * Performance Monitoring Service
 * 
 * Tracks app performance metrics:
 * - Screen load times
 * - API response times
 * - Animation frame rates
 * - Memory usage
 */

interface PerformanceMetric {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  metadata?: Record<string, any>;
}

class PerformanceMonitoringService {
  private metrics: Map<string, PerformanceMetric> = new Map();
  private apiCallTimes: Map<string, number> = new Map();
  private appStartTime: number = Date.now();

  /**
   * Record app startup time
   */
  recordAppStart() {
    const duration = Date.now() - this.appStartTime;
    if (config.enableLogging) {
      console.log(`[Performance] App Startup: ${duration}ms`);
    }
    // TODO: Send to analytics
  }

  /**
   * Start measuring a performance metric
   */
  startMeasure(name: string, metadata?: Record<string, any>) {
    this.metrics.set(name, {
      name,
      startTime: Date.now(),
      metadata,
    });

    if (config.enableLogging) {
      console.log(`[Performance] Started: ${name}`);
    }
  }

  /**
   * End measuring and log the result
   */
  endMeasure(name: string, metadata?: Record<string, any>) {
    const metric = this.metrics.get(name);
    if (!metric) {
      console.warn(`[Performance] No metric found for: ${name}`);
      return;
    }

    const endTime = Date.now();
    const duration = endTime - metric.startTime;

    const finalMetric: PerformanceMetric = {
      ...metric,
      endTime,
      duration,
      metadata: { ...metric.metadata, ...metadata },
    };

    if (config.enableLogging) {
      console.log(`[Performance] Completed: ${name} - ${duration}ms`, finalMetric.metadata);
    }

    // TODO: Send to analytics service (Mixpanel, Amplitude, etc.)
    this.metrics.delete(name);

    return finalMetric;
  }

  /**
   * Measure screen load time
   */
  measureScreenLoad(screenName: string) {
    const measureName = `screen_load_${screenName}`;
    this.startMeasure(measureName, { screen: screenName });

    // Wait for interactions to complete
    InteractionManager.runAfterInteractions(() => {
      this.endMeasure(measureName);
    });
  }

  /**
   * Measure API call duration
   */
  startApiCall(endpoint: string, method: string = 'GET') {
    const callId = `${method}_${endpoint}_${Date.now()}`;
    this.apiCallTimes.set(callId, Date.now());
    return callId;
  }

  /**
   * End API call measurement
   */
  endApiCall(
    callId: string,
    success: boolean,
    statusCode?: number,
    error?: string
  ) {
    const startTime = this.apiCallTimes.get(callId);
    if (!startTime) return;

    const duration = Date.now() - startTime;
    this.apiCallTimes.delete(callId);

    if (config.enableLogging) {
      console.log(`[Performance] API Call: ${callId} - ${duration}ms`, {
        success,
        statusCode,
        error,
      });
    }

    // TODO: Send to analytics
    return { duration, success, statusCode, error };
  }

  /**
   * Measure component render time
   */
  measureComponentRender(componentName: string) {
    const measureName = `component_render_${componentName}`;
    this.startMeasure(measureName, { component: componentName });

    return () => {
      this.endMeasure(measureName);
    };
  }

  /**
   * Track slow operation warning
   */
  warnSlowOperation(operationName: string, threshold: number = 1000) {
    const metric = this.metrics.get(operationName);
    if (!metric) return;

    const duration = Date.now() - metric.startTime;
    if (duration > threshold) {
      console.warn(
        `[Performance] Slow operation detected: ${operationName} took ${duration}ms (threshold: ${threshold}ms)`
      );
    }
  }

  /**
   * Get current memory usage (if available)
   */
  getMemoryUsage(): number | null {
    // React Native doesn't expose memory APIs directly
    // This would require native modules
    return null;
  }

  /**
   * Clear all metrics
   */
  clearMetrics() {
    this.metrics.clear();
    this.apiCallTimes.clear();
  }
}

// Export singleton
export const performanceMonitoring = new PerformanceMonitoringService();

/**
 * React hook for measuring component performance
 */
export const usePerformanceMonitoring = (componentName: string) => {
  const endMeasure = performanceMonitoring.measureComponentRender(componentName);
  
  // Return cleanup function
  return endMeasure;
};
