import { apiClient } from './apiClient';
import { JobFeedResponse } from '@smart83/shared-types';

export const jobService = {
  getJobFeed: async (limit: number = 10): Promise<JobFeedResponse> => {
    return apiClient.getJobFeed(limit);
  }
};
