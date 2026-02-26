import React from 'react';

/**
 * Feature Flags Service
 * 
 * Enables/disables features without app updates
 * Useful for A/B testing, gradual rollouts, and emergency disables
 */

export interface FeatureFlags {
  // Core features
  jobDiscovery: boolean;
  applicationTracking: boolean;
  profileManagement: boolean;

  // Advanced features
  biometricAuth: boolean;
  pushNotifications: boolean;
  offlineMode: boolean;
  z83Generation: boolean;

  // Experimental features
  advancedFilters: boolean;
  jobRecommendations: boolean;
  gamification: boolean;
  premiumFeatures: boolean;

  // Beta features
  newUI: boolean;
  darkMode: boolean;
  multiLanguage: boolean;

  // Maintenance
  maintenanceMode: boolean;
  readOnlyMode: boolean;
}

// Default feature flags (all features enabled)
const DEFAULT_FLAGS: FeatureFlags = {
  jobDiscovery: true,
  applicationTracking: true,
  profileManagement: true,
  biometricAuth: true,
  pushNotifications: true,
  offlineMode: true,
  z83Generation: true,
  advancedFilters: true,
  jobRecommendations: true,
  gamification: false, // Disabled by default
  premiumFeatures: false, // Disabled by default
  newUI: false, // Disabled by default
  darkMode: true,
  multiLanguage: false, // Disabled by default
  maintenanceMode: false,
  readOnlyMode: false,
};

class FeatureFlagsService {
  private flags: FeatureFlags = { ...DEFAULT_FLAGS };
  private listeners: Set<(flags: FeatureFlags) => void> = new Set();

  /**
   * Initialize feature flags from server
   */
  async initialize() {
    try {
      // TODO: Fetch flags from backend
      // const response = await apiClient.getFeatureFlags();
      // this.setFlags(response.flags);
      
      // For now, use defaults
      this.flags = { ...DEFAULT_FLAGS };
    } catch (error) {
      console.error('Failed to fetch feature flags:', error);
      // Use defaults on error
      this.flags = { ...DEFAULT_FLAGS };
    }
  }

  /**
   * Check if feature is enabled
   */
  isEnabled(feature: keyof FeatureFlags): boolean {
    return this.flags[feature] ?? false;
  }

  /**
   * Check if feature is disabled
   */
  isDisabled(feature: keyof FeatureFlags): boolean {
    return !this.isEnabled(feature);
  }

  /**
   * Get all flags
   */
  getAll(): FeatureFlags {
    return { ...this.flags };
  }

  /**
   * Set flags (from server)
   */
  setFlags(flags: Partial<FeatureFlags>) {
    this.flags = { ...this.flags, ...flags };
    this.notifyListeners();
  }

  /**
   * Set single flag (for testing)
   */
  setFlag(feature: keyof FeatureFlags, enabled: boolean) {
    this.flags[feature] = enabled;
    this.notifyListeners();
  }

  /**
   * Reset to defaults
   */
  reset() {
    this.flags = { ...DEFAULT_FLAGS };
    this.notifyListeners();
  }

  /**
   * Subscribe to flag changes
   */
  subscribe(listener: (flags: FeatureFlags) => void): (() => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Notify all listeners
   */
  private notifyListeners() {
    this.listeners.forEach((listener) => listener(this.getAll()));
  }

  /**
   * Check if in maintenance mode
   */
  isInMaintenanceMode(): boolean {
    return this.isEnabled('maintenanceMode');
  }

  /**
   * Check if in read-only mode
   */
  isInReadOnlyMode(): boolean {
    return this.isEnabled('readOnlyMode');
  }

  /**
   * Get user-specific flags (for A/B testing)
   */
  getUserFlags(userId: string): FeatureFlags {
    // TODO: Implement user-specific flag logic
    // For example: hash userId to determine which variant they're in
    return this.getAll();
  }
}

// Export singleton
export const featureFlags = new FeatureFlagsService();

/**
 * React hook for feature flags
 */
export const useFeatureFlags = () => {
  const [flags, setFlags] = React.useState<FeatureFlags>(featureFlags.getAll());

  React.useEffect(() => {
    const unsubscribe = featureFlags.subscribe(setFlags);
    return () => unsubscribe();
  }, []);

  return {
    flags,
    isEnabled: (feature: keyof FeatureFlags) => flags[feature],
    isDisabled: (feature: keyof FeatureFlags) => !flags[feature],
  };
};

/**
 * Conditional rendering based on feature flags
 */
export const FeatureGate: React.FC<{
  feature: keyof FeatureFlags;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}> = ({ feature, children, fallback = null }) => {
  const { isEnabled } = useFeatureFlags();

  if (isEnabled(feature)) {
    return children as React.ReactElement;
  }

  return (fallback as React.ReactElement) || null;
};
