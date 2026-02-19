import * as Linking from 'expo-linking';

/**
 * Deep Linking Configuration for Smart83
 * 
 * Supported URLs:
 * - smart83://job/:jobId - Open specific job
 * - smart83://application/:applicationId - View application status
 * - smart83://profile - Open profile screen
 * - https://smart83.app/job/:jobId - Universal link for jobs
 */

const prefix = Linking.createURL('/');

export const linking = {
  prefixes: [prefix, 'smart83://', 'https://smart83.app'],
  config: {
    screens: {
      Auth: {
        screens: {
          Login: 'login',
          Register: 'register',
        },
      },
      Main: {
        path: 'main',
        screens: {
          Feed: 'feed',
          Applications: 'applications',
          Profile: 'profile',
          Settings: 'settings',
        },
      },
    },
  },
};

/**
 * Parse incoming deep link URL
 */
export const parseDeepLink = (url: string): {
  screen: string;
  params?: Record<string, string>;
} | null => {
  const parsed = Linking.parse(url);
  
  if (!parsed.path) {
    return null;
  }

  // Handle job links
  if (parsed.path.startsWith('job/')) {
    const jobId = parsed.path.split('/')[1];
    return {
      screen: 'JobDetail',
      params: { jobId },
    };
  }

  // Handle application links
  if (parsed.path.startsWith('application/')) {
    const applicationId = parsed.path.split('/')[1];
    return {
      screen: 'ApplicationDetail',
      params: { applicationId },
    };
  }

  // Handle profile link
  if (parsed.path === 'profile') {
    return {
      screen: 'Profile',
    };
  }

  return null;
};

/**
 * Generate shareable deep link for a job
 */
export const createJobLink = (jobId: string): string => {
  return `https://smart83.app/job/${jobId}`;
};

/**
 * Generate shareable deep link for an application
 */
export const createApplicationLink = (applicationId: string): string => {
  return `https://smart83.app/application/${applicationId}`;
};
