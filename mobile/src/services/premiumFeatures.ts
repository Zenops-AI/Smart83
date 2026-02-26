import { logger } from './logger';
import { analytics } from './analytics';

/**
 * Premium Features Service
 * 
 * Manages premium/paid features and subscriptions
 * - Premium tier management
 * - Feature access control
 * - Subscription handling
 * - Trial periods
 */

export type PremiumTier = 'free' | 'pro' | 'enterprise';

export interface PremiumFeature {
  id: string;
  name: string;
  description: string;
  tier: PremiumTier;
  enabled: boolean;
}

export interface Subscription {
  userId: string;
  tier: PremiumTier;
  startDate: string;
  endDate?: string;
  autoRenew: boolean;
  paymentMethod?: string;
  status: 'active' | 'cancelled' | 'expired';
}

export interface TrialPeriod {
  userId: string;
  startDate: string;
  endDate: string;
  tier: PremiumTier;
  used: boolean;
}

class PremiumFeaturesService {
  private subscriptions: Map<string, Subscription> = new Map();
  private trials: Map<string, TrialPeriod> = new Map();
  private features: Map<string, PremiumFeature> = new Map();

  constructor() {
    this.initializePremiumFeatures();
  }

  /**
   * Initialize premium features
   */
  private initializePremiumFeatures() {
    const featuresList: PremiumFeature[] = [
      {
        id: 'advanced-filters',
        name: 'Advanced Job Filters',
        description: 'Filter by salary, experience, benefits, and more',
        tier: 'pro',
        enabled: true,
      },
      {
        id: 'job-recommendations',
        name: 'AI Job Recommendations',
        description: 'Get personalized job recommendations',
        tier: 'pro',
        enabled: true,
      },
      {
        id: 'saved-searches',
        name: 'Saved Job Searches',
        description: 'Save and organize your job searches',
        tier: 'pro',
        enabled: true,
      },
      {
        id: 'application-analytics',
        name: 'Application Analytics',
        description: 'Track application success rates and insights',
        tier: 'pro',
        enabled: true,
      },
      {
        id: 'priority-support',
        name: 'Priority Support',
        description: '24/7 priority customer support',
        tier: 'pro',
        enabled: true,
      },
      {
        id: 'bulk-applications',
        name: 'Bulk Applications',
        description: 'Apply to multiple jobs at once',
        tier: 'enterprise',
        enabled: true,
      },
      {
        id: 'team-management',
        name: 'Team Management',
        description: 'Manage multiple team members',
        tier: 'enterprise',
        enabled: true,
      },
      {
        id: 'custom-branding',
        name: 'Custom Branding',
        description: 'White-label the app with your branding',
        tier: 'enterprise',
        enabled: true,
      },
      {
        id: 'api-access',
        name: 'API Access',
        description: 'Access Smart83 API for integrations',
        tier: 'enterprise',
        enabled: true,
      },
    ];

    featuresList.forEach(feature => {
      this.features.set(feature.id, feature);
    });
  }

  /**
   * Start subscription
   */
  startSubscription(userId: string, tier: PremiumTier, monthlyPrice: number) {
    const subscription: Subscription = {
      userId,
      tier,
      startDate: new Date().toISOString(),
      autoRenew: true,
      status: 'active',
    };

    this.subscriptions.set(userId, subscription);
    logger.info('Subscription started', { userId, tier, monthlyPrice });
    analytics.track('subscription_started', { userId, tier, monthlyPrice });
  }

  /**
   * Cancel subscription
   */
  cancelSubscription(userId: string) {
    const subscription = this.subscriptions.get(userId);
    if (subscription) {
      subscription.status = 'cancelled';
      subscription.endDate = new Date().toISOString();
      logger.info('Subscription cancelled', { userId });
      analytics.track('subscription_cancelled', { userId });
    }
  }

  /**
   * Upgrade subscription
   */
  upgradeSubscription(userId: string, newTier: PremiumTier) {
    const subscription = this.subscriptions.get(userId);
    if (subscription) {
      const oldTier = subscription.tier;
      subscription.tier = newTier;
      logger.info('Subscription upgraded', { userId, oldTier, newTier });
      analytics.track('subscription_upgraded', { userId, oldTier, newTier });
    }
  }

  /**
   * Start free trial
   */
  startFreeTrial(userId: string, tier: PremiumTier = 'pro', durationDays: number = 7) {
    // Check if trial already used
    if (this.trials.has(userId)) {
      throw new Error('User has already used their free trial');
    }

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    const trial: TrialPeriod = {
      userId,
      startDate: new Date().toISOString(),
      endDate: endDate.toISOString(),
      tier,
      used: false,
    };

    this.trials.set(userId, trial);
    logger.info('Free trial started', { userId, tier, durationDays });
    analytics.track('trial_started', { userId, tier, durationDays });
  }

  /**
   * Check if trial is active
   */
  isTrialActive(userId: string): boolean {
    const trial = this.trials.get(userId);
    if (!trial) return false;

    const now = new Date();
    const endDate = new Date(trial.endDate);
    return now < endDate;
  }

  /**
   * Get user subscription
   */
  getSubscription(userId: string): Subscription | null {
    return this.subscriptions.get(userId) || null;
  }

  /**
   * Get user tier
   */
  getUserTier(userId: string): PremiumTier {
    // Check active subscription
    const subscription = this.subscriptions.get(userId);
    if (subscription && subscription.status === 'active') {
      return subscription.tier;
    }

    // Check active trial
    if (this.isTrialActive(userId)) {
      const trial = this.trials.get(userId);
      return trial?.tier || 'free';
    }

    return 'free';
  }

  /**
   * Check if feature is available
   */
  isFeatureAvailable(userId: string, featureId: string): boolean {
    const feature = this.features.get(featureId);
    if (!feature || !feature.enabled) {
      return false;
    }

    const userTier = this.getUserTier(userId);

    // Free tier has no premium features
    if (userTier === 'free') {
      return feature.tier === 'free';
    }

    // Pro tier has pro and free features
    if (userTier === 'pro') {
      return feature.tier === 'free' || feature.tier === 'pro';
    }

    // Enterprise tier has all features
    return true;
  }

  /**
   * Get available features for user
   */
  getAvailableFeatures(userId: string): PremiumFeature[] {
    const userTier = this.getUserTier(userId);
    
    return Array.from(this.features.values()).filter(feature => {
      if (!feature.enabled) return false;
      
      if (userTier === 'free') {
        return feature.tier === 'free';
      }
      
      if (userTier === 'pro') {
        return feature.tier === 'free' || feature.tier === 'pro';
      }
      
      return true; // enterprise
    });
  }

  /**
   * Get pricing
   */
  getPricing(): Record<PremiumTier, { price: number; features: string[] }> {
    return {
      free: {
        price: 0,
        features: ['Basic job search', 'Application tracking', 'Profile management'],
      },
      pro: {
        price: 99, // ZAR per month
        features: [
          'All Free features',
          'Advanced filters',
          'Job recommendations',
          'Saved searches',
          'Application analytics',
          'Priority support',
        ],
      },
      enterprise: {
        price: 499, // ZAR per month
        features: [
          'All Pro features',
          'Bulk applications',
          'Team management',
          'Custom branding',
          'API access',
          'Dedicated support',
        ],
      },
    };
  }

  /**
   * Get feature by ID
   */
  getFeature(featureId: string): PremiumFeature | undefined {
    return this.features.get(featureId);
  }

  /**
   * Get all features
   */
  getAllFeatures(): PremiumFeature[] {
    return Array.from(this.features.values());
  }

  /**
   * Reset for testing
   */
  reset() {
    this.subscriptions.clear();
    this.trials.clear();
    logger.info('Premium features service reset');
  }
}

// Export singleton
export const premiumFeatures = new PremiumFeaturesService();

/**
 * React hook for premium features
 */
export const usePremiumFeatures = (userId: string) => {
  const tier = premiumFeatures.getUserTier(userId);
  const subscription = premiumFeatures.getSubscription(userId);
  const availableFeatures = premiumFeatures.getAvailableFeatures(userId);

  return {
    tier,
    subscription,
    availableFeatures,
    isFeatureAvailable: (featureId: string) => premiumFeatures.isFeatureAvailable(userId, featureId),
    isTrialActive: () => premiumFeatures.isTrialActive(userId),
    startFreeTrial: (durationDays?: number) => premiumFeatures.startFreeTrial(userId, 'pro', durationDays),
    upgradeSubscription: (newTier: PremiumTier) => premiumFeatures.upgradeSubscription(userId, newTier),
    cancelSubscription: () => premiumFeatures.cancelSubscription(userId),
  };
};
