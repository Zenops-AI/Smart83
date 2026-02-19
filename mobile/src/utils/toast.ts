import { Alert, Platform, ToastAndroid } from 'react-native';

/**
 * Cross-platform toast notification utility
 * Uses native ToastAndroid on Android and Alert on iOS
 */

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
  type?: ToastType;
  duration?: 'short' | 'long';
}

const getToastIcon = (type: ToastType): string => {
  switch (type) {
    case 'success':
      return '✓';
    case 'error':
      return '✗';
    case 'warning':
      return '⚠';
    case 'info':
    default:
      return 'ℹ';
  }
};

export const toast = {
  show: (message: string, options: ToastOptions = {}) => {
    const { type = 'info', duration = 'short' } = options;
    const icon = getToastIcon(type);
    const formattedMessage = `${icon} ${message}`;

    if (Platform.OS === 'android') {
      ToastAndroid.show(
        formattedMessage,
        duration === 'short' ? ToastAndroid.SHORT : ToastAndroid.LONG
      );
    } else {
      // iOS fallback using Alert
      Alert.alert('', formattedMessage);
    }
  },

  success: (message: string, duration: 'short' | 'long' = 'short') => {
    toast.show(message, { type: 'success', duration });
  },

  error: (message: string, duration: 'short' | 'long' = 'long') => {
    toast.show(message, { type: 'error', duration });
  },

  warning: (message: string, duration: 'short' | 'long' = 'short') => {
    toast.show(message, { type: 'warning', duration });
  },

  info: (message: string, duration: 'short' | 'long' = 'short') => {
    toast.show(message, { type: 'info', duration });
  },
};
