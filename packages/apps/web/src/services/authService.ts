import { apiClient } from './apiClient';
import { LoginRequest, AuthResponse } from '@smart83/shared-types';

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    return apiClient.login(credentials);
  },
  
  logout: async (): Promise<void> => {
    apiClient.clearToken();
  },
  
  getCurrentUser: () => {
    // This would typically check local storage or a session
    return null; 
  }
};
