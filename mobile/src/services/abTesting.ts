import { logger } from './logger';
import { advancedAnalytics } from './advancedAnalytics';

/**
 * A/B Testing Framework
 * 
 * Enables running experiments to test new features
 * and optimize user experience
 */

export interface ABTest {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  variants: {
    id: string;
    name: string;
    weight: number; // 0-100
  }[];
  status: 'active' | 'paused' | 'completed';
  targetAudience?: {
    minVersion?: string;
    maxVersion?: string;
    countries?: string[];
    userSegments?: string[];
  };
}

export interface ABTestResult {
  testId: string;
  variantId: string;
  userId: string;
  metrics: {
    conversions: number;
    impressions: number;
    conversionRate: number;
  };
}

class ABTestingService {
  private tests: Map<string, ABTest> = new Map();
  private userVariants: Map<string, string> = new Map(); // userId -> variantId
  private results: ABTestResult[] = [];

  /**
   * Create a new A/B test
   */
  createTest(test: ABTest) {
    // Validate weights sum to 100
    const totalWeight = test.variants.reduce((sum, v) => sum + v.weight, 0);
    if (totalWeight !== 100) {
      throw new Error(`Variant weights must sum to 100, got ${totalWeight}`);
    }

    this.tests.set(test.id, test);
    logger.info('A/B test created', { testId: test.id, name: test.name });
  }

  /**
   * Get test by ID
   */
  getTest(testId: string): ABTest | undefined {
    return this.tests.get(testId);
  }

  /**
   * Get all active tests
   */
  getActiveTests(): ABTest[] {
    return Array.from(this.tests.values()).filter(t => t.status === 'active');
  }

  /**
   * Assign user to variant
   */
  assignVariant(testId: string, userId: string): string {
    const test = this.getTest(testId);
    if (!test) {
      throw new Error(`Test ${testId} not found`);
    }

    // Check if user already assigned
    const existingKey = `${testId}:${userId}`;
    if (this.userVariants.has(existingKey)) {
      return this.userVariants.get(existingKey)!;
    }

    // Assign variant based on weights
    const variant = this.selectVariant(test.variants);
    this.userVariants.set(existingKey, variant.id);

    advancedAnalytics.trackABTestVariant(test.name, variant.name, userId);
    logger.info('User assigned to variant', { testId, userId, variantId: variant.id });

    return variant.id;
  }

  /**
   * Get user's variant for test
   */
  getUserVariant(testId: string, userId: string): string | null {
    const key = `${testId}:${userId}`;
    return this.userVariants.get(key) || null;
  }

  /**
   * Track test conversion
   */
  trackConversion(testId: string, userId: string, variantId: string) {
    const result: ABTestResult = {
      testId,
      variantId,
      userId,
      metrics: {
        conversions: 1,
        impressions: 1,
        conversionRate: 1,
      },
    };

    this.results.push(result);
    logger.info('Test conversion tracked', { testId, userId, variantId });
  }

  /**
   * Get test results
   */
  getResults(testId: string): Map<string, { conversions: number; impressions: number; conversionRate: number }> {
    const testResults = this.results.filter(r => r.testId === testId);
    const variantStats = new Map<string, { conversions: number; impressions: number; conversionRate: number }>();

    testResults.forEach(result => {
      const variantId = result.variantId;
      const current = variantStats.get(variantId) || { conversions: 0, impressions: 0, conversionRate: 0 };

      current.conversions += result.metrics.conversions;
      current.impressions += result.metrics.impressions;
      current.conversionRate = (current.conversions / current.impressions) * 100;

      variantStats.set(variantId, current);
    });

    return variantStats;
  }

  /**
   * Determine statistical significance
   */
  isSignificant(testId: string, minSampleSize: number = 100): boolean {
    const testResults = this.results.filter(r => r.testId === testId);
    return testResults.length >= minSampleSize;
  }

  /**
   * Get winning variant
   */
  getWinner(testId: string): string | null {
    const results = this.getResults(testId);
    
    if (results.size === 0) return null;

    let winner: [string, { conversions: number; impressions: number; conversionRate: number }] | null = null;

    results.forEach((stats, variantId) => {
      if (!winner || stats.conversionRate > winner[1].conversionRate) {
        winner = [variantId, stats];
      }
    });

    return winner ? winner[0] : null;
  }

  /**
   * End test
   */
  endTest(testId: string) {
    const test = this.getTest(testId);
    if (test) {
      test.status = 'completed';
      test.endDate = new Date().toISOString();
      logger.info('A/B test ended', { testId, name: test.name });
    }
  }

  /**
   * Pause test
   */
  pauseTest(testId: string) {
    const test = this.getTest(testId);
    if (test) {
      test.status = 'paused';
      logger.info('A/B test paused', { testId });
    }
  }

  /**
   * Resume test
   */
  resumeTest(testId: string) {
    const test = this.getTest(testId);
    if (test) {
      test.status = 'active';
      logger.info('A/B test resumed', { testId });
    }
  }

  /**
   * Select variant based on weights
   */
  private selectVariant(variants: ABTest['variants']): ABTest['variants'][0] {
    const random = Math.random() * 100;
    let cumulative = 0;

    for (const variant of variants) {
      cumulative += variant.weight;
      if (random < cumulative) {
        return variant;
      }
    }

    // Fallback to last variant
    return variants[variants.length - 1];
  }

  /**
   * Reset for testing
   */
  reset() {
    this.tests.clear();
    this.userVariants.clear();
    this.results = [];
    logger.info('A/B testing service reset');
  }
}

// Export singleton
export const abTesting = new ABTestingService();

/**
 * React hook for A/B testing
 */
export const useABTest = (testId: string, userId: string) => {
  const variant = abTesting.assignVariant(testId, userId);
  const test = abTesting.getTest(testId);

  return {
    variant,
    test,
    trackConversion: () => abTesting.trackConversion(testId, userId, variant),
  };
};

/**
 * Predefined A/B tests
 */
export const PREDEFINED_TESTS = {
  NEW_UI: {
    id: 'test-new-ui',
    name: 'New UI Design',
    description: 'Testing new UI design vs current design',
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    variants: [
      { id: 'control', name: 'Current UI', weight: 50 },
      { id: 'treatment', name: 'New UI', weight: 50 },
    ],
    status: 'active' as const,
  },
  ONBOARDING_FLOW: {
    id: 'test-onboarding',
    name: 'Onboarding Flow',
    description: 'Testing simplified onboarding vs full onboarding',
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    variants: [
      { id: 'full', name: 'Full Onboarding', weight: 50 },
      { id: 'simplified', name: 'Simplified Onboarding', weight: 50 },
    ],
    status: 'active' as const,
  },
  PUSH_NOTIFICATION_FREQUENCY: {
    id: 'test-push-frequency',
    name: 'Push Notification Frequency',
    description: 'Testing different push notification frequencies',
    startDate: new Date().toISOString(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    variants: [
      { id: 'daily', name: 'Daily Notifications', weight: 33 },
      { id: 'weekly', name: 'Weekly Notifications', weight: 33 },
      { id: 'control', name: 'No Extra Notifications', weight: 34 },
    ],
    status: 'active' as const,
  },
} as const;
