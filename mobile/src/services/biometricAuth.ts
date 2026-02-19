import * as LocalAuthentication from 'expo-local-authentication';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Biometric Authentication Service
 * 
 * Supports:
 * - Face ID (iOS)
 * - Touch ID (iOS)
 * - Fingerprint (Android)
 * - Secure credential storage
 */

const BIOMETRIC_ENABLED_KEY = 'biometric_auth_enabled';
const STORED_CREDENTIALS_KEY = 'stored_credentials';

export interface BiometricCapabilities {
  isAvailable: boolean;
  hasHardware: boolean;
  isEnrolled: boolean;
  supportedTypes: LocalAuthentication.AuthenticationType[];
}

/**
 * Check if biometric authentication is available on this device
 */
export const checkBiometricCapabilities = async (): Promise<BiometricCapabilities> => {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const isEnrolled = await LocalAuthentication.isEnrolledAsync();
  const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();

  return {
    isAvailable: hasHardware && isEnrolled,
    hasHardware,
    isEnrolled,
    supportedTypes,
  };
};

/**
 * Get human-readable biometric type name
 */
export const getBiometricTypeName = (
  types: LocalAuthentication.AuthenticationType[]
): string => {
  if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
    return Platform.OS === 'ios' ? 'Face ID' : 'Face Recognition';
  }
  if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
    return Platform.OS === 'ios' ? 'Touch ID' : 'Fingerprint';
  }
  if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
    return 'Iris Scan';
  }
  return 'Biometric';
};

/**
 * Authenticate user with biometrics
 */
export const authenticateWithBiometrics = async (
  promptMessage: string = 'Authenticate to continue'
): Promise<{ success: boolean; error?: string }> => {
  try {
    const capabilities = await checkBiometricCapabilities();

    if (!capabilities.isAvailable) {
      return {
        success: false,
        error: capabilities.hasHardware
          ? 'No biometric credentials enrolled'
          : 'Biometric authentication not available',
      };
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Cancel',
      disableDeviceFallback: false, // Allow PIN/password fallback
      fallbackLabel: 'Use PIN',
    });

    if (result.success) {
      return { success: true };
    } else {
      return {
        success: false,
        error: result.error || 'Authentication failed',
      };
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
};

/**
 * Enable biometric authentication for the app
 */
export const enableBiometricAuth = async (): Promise<boolean> => {
  try {
    await SecureStore.setItemAsync(BIOMETRIC_ENABLED_KEY, 'true');
    return true;
  } catch (error) {
    console.error('Failed to enable biometric auth:', error);
    return false;
  }
};

/**
 * Disable biometric authentication
 */
export const disableBiometricAuth = async (): Promise<boolean> => {
  try {
    await SecureStore.deleteItemAsync(BIOMETRIC_ENABLED_KEY);
    await SecureStore.deleteItemAsync(STORED_CREDENTIALS_KEY);
    return true;
  } catch (error) {
    console.error('Failed to disable biometric auth:', error);
    return false;
  }
};

/**
 * Check if biometric auth is enabled
 */
export const isBiometricAuthEnabled = async (): Promise<boolean> => {
  try {
    const enabled = await SecureStore.getItemAsync(BIOMETRIC_ENABLED_KEY);
    return enabled === 'true';
  } catch (error) {
    return false;
  }
};

/**
 * Store credentials securely (encrypted)
 */
export const storeCredentials = async (
  email: string,
  token: string
): Promise<boolean> => {
  try {
    const credentials = JSON.stringify({ email, token });
    await SecureStore.setItemAsync(STORED_CREDENTIALS_KEY, credentials);
    return true;
  } catch (error) {
    console.error('Failed to store credentials:', error);
    return false;
  }
};

/**
 * Retrieve stored credentials
 */
export const getStoredCredentials = async (): Promise<{
  email: string;
  token: string;
} | null> => {
  try {
    const credentials = await SecureStore.getItemAsync(STORED_CREDENTIALS_KEY);
    if (credentials) {
      return JSON.parse(credentials);
    }
    return null;
  } catch (error) {
    console.error('Failed to retrieve credentials:', error);
    return null;
  }
};

/**
 * Clear stored credentials
 */
export const clearStoredCredentials = async (): Promise<boolean> => {
  try {
    await SecureStore.deleteItemAsync(STORED_CREDENTIALS_KEY);
    return true;
  } catch (error) {
    console.error('Failed to clear credentials:', error);
    return false;
  }
};
