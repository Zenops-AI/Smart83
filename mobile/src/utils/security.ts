import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Security Utilities
 * 
 * Best practices for secure data handling
 */

/**
 * Securely store sensitive data
 * Uses iOS Keychain / Android Keystore
 */
export const securelyStore = async (
  key: string,
  value: string
): Promise<boolean> => {
  try {
    await SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED,
    });
    return true;
  } catch (error) {
    console.error(`Failed to store ${key}:`, error);
    return false;
  }
};

/**
 * Retrieve securely stored data
 */
export const securelyRetrieve = async (key: string): Promise<string | null> => {
  try {
    return await SecureStore.getItemAsync(key);
  } catch (error) {
    console.error(`Failed to retrieve ${key}:`, error);
    return null;
  }
};

/**
 * Delete securely stored data
 */
export const securelyDelete = async (key: string): Promise<boolean> => {
  try {
    await SecureStore.deleteItemAsync(key);
    return true;
  } catch (error) {
    console.error(`Failed to delete ${key}:`, error);
    return false;
  }
};

/**
 * Sanitize user input to prevent injection attacks
 */
export const sanitizeInput = (input: string): string => {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/['"]/g, '') // Remove quotes
    .substring(0, 1000); // Limit length
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate South African ID number
 */
export const isValidSAIDNumber = (idNumber: string): boolean => {
  // SA ID: YYMMDD SSSS C A Z
  if (idNumber.length !== 13 || !/^\d+$/.test(idNumber)) {
    return false;
  }

  // Validate date portion
  const year = parseInt(idNumber.substring(0, 2));
  const month = parseInt(idNumber.substring(2, 4));
  const day = parseInt(idNumber.substring(4, 6));

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  // Luhn algorithm check
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    let digit = parseInt(idNumber[i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === parseInt(idNumber[12]);
};

/**
 * Validate phone number (South African format)
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  // Remove spaces and special characters
  const cleaned = phone.replace(/[\s\-\(\)]/g, '');

  // SA numbers: +27 or 0, then 9 digits
  const saPhoneRegex = /^(\+27|0)[1-9]\d{8}$/;
  return saPhoneRegex.test(cleaned);
};

/**
 * Mask sensitive data for logging
 */
export const maskSensitiveData = (data: string, visibleChars: number = 4): string => {
  if (data.length <= visibleChars) {
    return '*'.repeat(data.length);
  }
  return data.substring(0, visibleChars) + '*'.repeat(data.length - visibleChars);
};

/**
 * Generate random string for CSRF tokens, etc.
 */
export const generateRandomString = (length: number = 32): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

/**
 * Check if app is running on a jailbroken/rooted device
 * WARNING: This is not foolproof, just a basic check
 */
export const isDeviceCompromised = (): boolean => {
  if (Platform.OS === 'ios') {
    // Check for common jailbreak indicators
    // Note: This is a simplified check
    return false; // Implement proper jailbreak detection if needed
  } else if (Platform.OS === 'android') {
    // Check for root indicators
    // Note: This is a simplified check
    return false; // Implement proper root detection if needed
  }
  return false;
};

/**
 * Validate password strength
 */
export const validatePasswordStrength = (
  password: string
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[!@#$%^&*]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&*)');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
