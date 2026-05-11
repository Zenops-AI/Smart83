import { apiClient } from './apiClient';
import { ProfileModel } from '@smart83/shared-types';

export const profileService = {
  getProfile: async (): Promise<ProfileModel> => {
    return apiClient.getProfile();
  },
  
  updateProfile: async (updates: Partial<ProfileModel>): Promise<ProfileModel> => {
    return apiClient.updateProfile(updates);
  }
};
