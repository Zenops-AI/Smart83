/**
 * Feature Flag Service
 * Handles feature toggling and gradual rollout logic.
 */

export type FeatureFlag = 
  | 'ai_career_suggestions'
  | 'new_swipe_ui'
  | 'biometric_login'
  | 'advanced_filters'
  | 'experimental_sync';

export interface FeatureConfig {
  enabled: boolean;
  rolloutPercentage: number; // 0 to 100
  metadata?: Record<string, any>;
}

class FeatureFlagService {
  private flags: Record<FeatureFlag, FeatureConfig> = {
    ai_career_suggestions: { enabled: false, rolloutPercentage: 0 },
    new_swipe_ui: { enabled: true, rolloutPercentage: 100 },
    biometric_login: { enabled: true, rolloutPercentage: 100 },
    advanced_filters: { enabled: false, rolloutPercentage: 20 },
    experimental_sync: { enabled: false, rolloutPercentage: 0 },
  };

  /**
   * Check if a feature is enabled for the current user
   * @param flag The feature flag to check
   * @param userId Optional user ID for deterministic rollout
   */
  isEnabled(flag: FeatureFlag, userId?: string): boolean {
    const config = this.flags[flag];
    if (!config) return false;
    if (!config.enabled) return false;
    if (config.rolloutPercentage >= 100) return true;
    if (config.rolloutPercentage <= 0) return false;

    if (!userId) return false; // Default to false if no userId for partial rollout

    // Deterministic rollout based on userId hash
    const hash = this.simpleHash(userId + flag);
    return (hash % 100) < config.rolloutPercentage;
  }

  /**
   * Update flags from remote config
   */
  updateFlags(newFlags: Partial<Record<FeatureFlag, FeatureConfig>>) {
    this.flags = { ...this.flags, ...newFlags };
  }

  /**
   * Get all active flags for debugging
   */
  getAllFlags() {
    return { ...this.flags };
  }

  /**
   * Sync flags with remote server
   */
  async syncWithRemote(): Promise<void> {
    try {
      // In a real app, this would be an API call to a remote config service
      // const response = await fetch('https://api.smart83.com/config/flags');
      // const remoteFlags = await response.json();
      
      // Mocking a remote update
      const remoteFlags: Partial<Record<FeatureFlag, FeatureConfig>> = {
        ai_career_suggestions: { enabled: true, rolloutPercentage: 50 },
        advanced_filters: { enabled: true, rolloutPercentage: 100 },
      };

      this.updateFlags(remoteFlags);
      console.log('Feature flags synced with remote');
    } catch (error) {
      console.error('Failed to sync feature flags', error);
    }
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }
}

export const featureFlags = new FeatureFlagService();
