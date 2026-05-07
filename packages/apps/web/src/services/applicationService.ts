import { apiClient } from './apiClient';
import { ApplicationModel } from '@smart83/shared-types';

export const applicationService = {
  getApplications: async (): Promise<ApplicationModel[]> => {
    return apiClient.getApplications();
  }
};
