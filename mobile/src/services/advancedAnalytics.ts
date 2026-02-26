import { analytics } from './analytics';
import { logger } from './logger';

/**
 * Advanced Analytics Service
 * 
 * Provides sophisticated analytics for:
 * - Funnel analysis
 * - Cohort analysis
 * - User segmentation
 * - Retention metrics
 * - Conversion tracking
 */

interface FunnelEvent {
  step: number;
  name: string;
  timestamp: string;
  userId: string;
  properties?: Record<string, any>;
}

interface CohortData {
  cohortDate: string;
  userId: string;
  retentionDay: number;
  active: boolean;
}

interface UserSegment {
  id: string;
  name: string;
  criteria: {
    minApplications?: number;
    maxApplications?: number;
    hasUploadedDocuments?: boolean;
    profileCompleteness?: number;
    lastActiveWithin?: number; // days
  };
}

class AdvancedAnalyticsService {
  private funnelEvents: FunnelEvent[] = [];
  private cohortData: CohortData[] = [];
  private userSegments: Map<string, UserSegment> = new Map();

  /**
   * Track funnel step
   */
  trackFunnelStep(step: number, name: string, properties?: Record<string, any>) {
    const event: FunnelEvent = {
      step,
      name,
      timestamp: new Date().toISOString(),
      userId: 'current-user-id', // TODO: Get from auth
      properties,
    };

    this.funnelEvents.push(event);
    analytics.track('funnel_step', { step, name, ...properties });
    logger.info('Funnel step tracked', { step, name });
  }

  /**
   * Calculate funnel conversion rates
   */
  calculateFunnelConversion(startStep: number, endStep: number): number {
    const startEvents = this.funnelEvents.filter(e => e.step === startStep);
    const endEvents = this.funnelEvents.filter(e => e.step === endStep);

    if (startEvents.length === 0) return 0;

    const conversionRate = (endEvents.length / startEvents.length) * 100;
    logger.info('Funnel conversion calculated', { startStep, endStep, conversionRate });

    return conversionRate;
  }

  /**
   * Get funnel drop-off analysis
   */
  getFunnelDropoff(): Array<{ step: number; dropoff: number }> {
    const stepCounts = new Map<number, number>();
    
    this.funnelEvents.forEach(event => {
      stepCounts.set(event.step, (stepCounts.get(event.step) || 0) + 1);
    });

    const sortedSteps = Array.from(stepCounts.entries()).sort((a, b) => a[0] - b[0]);
    const dropoffAnalysis: Array<{ step: number; dropoff: number }> = [];

    for (let i = 0; i < sortedSteps.length - 1; i++) {
      const currentCount = sortedSteps[i][1];
      const nextCount = sortedSteps[i + 1][1];
      const dropoff = ((currentCount - nextCount) / currentCount) * 100;

      dropoffAnalysis.push({
        step: sortedSteps[i][0],
        dropoff: Math.round(dropoff),
      });
    }

    return dropoffAnalysis;
  }

  /**
   * Track cohort for retention analysis
   */
  trackCohort(userId: string, retentionDay: number, active: boolean) {
    const cohortDate = new Date().toISOString().split('T')[0];
    
    this.cohortData.push({
      cohortDate,
      userId,
      retentionDay,
      active,
    });

    analytics.track('cohort_tracked', { userId, retentionDay, active });
  }

  /**
   * Calculate retention rate for cohort
   */
  calculateRetention(cohortDate: string, retentionDay: number): number {
    const cohortUsers = this.cohortData.filter(c => c.cohortDate === cohortDate);
    const activeUsers = cohortUsers.filter(c => c.retentionDay === retentionDay && c.active);

    if (cohortUsers.length === 0) return 0;

    const retentionRate = (activeUsers.length / cohortUsers.length) * 100;
    logger.info('Retention calculated', { cohortDate, retentionDay, retentionRate });

    return retentionRate;
  }

  /**
   * Create user segment
   */
  createSegment(id: string, name: string, criteria: UserSegment['criteria']) {
    const segment: UserSegment = { id, name, criteria };
    this.userSegments.set(id, segment);
    logger.info('User segment created', { id, name });
  }

  /**
   * Get segment by ID
   */
  getSegment(id: string): UserSegment | undefined {
    return this.userSegments.get(id);
  }

  /**
   * Get all segments
   */
  getAllSegments(): UserSegment[] {
    return Array.from(this.userSegments.values());
  }

  /**
   * Track custom event with properties
   */
  trackCustomEvent(eventName: string, properties: Record<string, any>) {
    analytics.track(eventName, properties);
    logger.info('Custom event tracked', { eventName, properties });
  }

  /**
   * Calculate user lifetime value (LTV)
   */
  calculateLTV(userId: string, applicationCount: number, avgSalary: number): number {
    // Simplified LTV calculation
    // LTV = (Average Application Value) × (Expected Applications per User)
    const ltv = (avgSalary * 0.01) * applicationCount; // 1% of salary per application
    
    analytics.track('ltv_calculated', { userId, ltv });
    logger.info('LTV calculated', { userId, ltv });

    return ltv;
  }

  /**
   * Get engagement score
   */
  calculateEngagementScore(
    loginCount: number,
    swipeCount: number,
    applicationCount: number,
    profileCompleteness: number
  ): number {
    // Weighted engagement score
    const score =
      (loginCount * 10) +
      (swipeCount * 5) +
      (applicationCount * 20) +
      (profileCompleteness * 15);

    return Math.min(score, 100); // Cap at 100
  }

  /**
   * Track A/B test variant
   */
  trackABTestVariant(testName: string, variant: string, userId: string) {
    analytics.track('ab_test_variant', { testName, variant, userId });
    logger.info('A/B test variant tracked', { testName, variant });
  }

  /**
   * Get analytics summary
   */
  getAnalyticsSummary() {
    return {
      totalFunnelEvents: this.funnelEvents.length,
      totalCohortRecords: this.cohortData.length,
      totalSegments: this.userSegments.size,
      funnelDropoff: this.getFunnelDropoff(),
    };
  }

  /**
   * Reset analytics data (for testing)
   */
  reset() {
    this.funnelEvents = [];
    this.cohortData = [];
    this.userSegments.clear();
    logger.info('Analytics data reset');
  }
}

// Export singleton
export const advancedAnalytics = new AdvancedAnalyticsService();

/**
 * Predefined user segments
 */
export const PREDEFINED_SEGMENTS = {
  POWER_USERS: {
    id: 'power-users',
    name: 'Power Users',
    criteria: {
      minApplications: 10,
      hasUploadedDocuments: true,
      profileCompleteness: 80,
    },
  },
  INACTIVE: {
    id: 'inactive',
    name: 'Inactive Users',
    criteria: {
      lastActiveWithin: 30,
    },
  },
  ENGAGED: {
    id: 'engaged',
    name: 'Engaged Users',
    criteria: {
      minApplications: 1,
      profileCompleteness: 50,
    },
  },
  BROWSERS: {
    id: 'browsers',
    name: 'Job Browsers',
    criteria: {
      maxApplications: 0,
    },
  },
} as const;
