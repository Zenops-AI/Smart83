import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { useLocalStore } from '../store/localStore';
import { API_ENDPOINTS, buildApiUrl, config } from '../config/environment';
import type {
  LoginRequest,
  AuthResponse,
  RegisterRequest,
  Job,
  Profile,
  SwipeIntent,
} from '../types/api';

/**
 * Production API Client
 * 
 * Features:
 * - Automatic token refresh
 * - Request/response interceptors
 * - Error handling
 * - Retry logic
 * - Timeout management
 * 
 * TODO: Replace mock endpoints with real backend when available
 */

class APIClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor() {
    this.client = axios.create({
      baseURL: config.apiBaseUrl,
      timeout: config.apiTimeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor - Add auth token
    this.client.interceptors.request.use(
      (config) => {
        const session = useLocalStore.getState().activeSession;
        if (session?.token) {
          config.headers.Authorization = `Bearer ${session.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - Handle errors and token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // Handle 401 Unauthorized - Token expired
        if (error.response?.status === 401 && !originalRequest._retry) {
          if (this.isRefreshing) {
            // Wait for token refresh to complete
            return new Promise((resolve) => {
              this.refreshSubscribers.push((token: string) => {
                originalRequest.headers.Authorization = `Bearer ${token}`;
                resolve(this.client(originalRequest));
              });
            });
          }

          originalRequest._retry = true;
          this.isRefreshing = true;

          try {
            const session = useLocalStore.getState().activeSession;
            if (session?.refreshToken) {
              const response = await this.refreshToken(session.refreshToken);
              const newToken = response.token;

              // Update session
              useLocalStore.getState().setActiveSession({
                ...session,
                token: newToken,
                expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
              });

              // Retry all pending requests
              this.refreshSubscribers.forEach((callback) => callback(newToken));
              this.refreshSubscribers = [];

              originalRequest.headers.Authorization = `Bearer ${newToken}`;
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed - logout user
            useLocalStore.getState().clearSession();
            return Promise.reject(refreshError);
          } finally {
            this.isRefreshing = false;
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Authentication
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>(
      API_ENDPOINTS.LOGIN,
      credentials
    );
    return response.data;
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>(
      API_ENDPOINTS.REGISTER,
      data
    );
    return response.data;
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    const response = await this.client.post<AuthResponse>(
      API_ENDPOINTS.REFRESH_TOKEN,
      { refreshToken }
    );
    return response.data;
  }

  async logout(): Promise<void> {
    await this.client.post(API_ENDPOINTS.LOGOUT);
  }

  // Jobs
  async getJobFeed(limit: number = 10): Promise<{ jobs: Job[] }> {
    const response = await this.client.get<{ jobs: Job[] }>(
      API_ENDPOINTS.JOB_FEED,
      { params: { limit } }
    );
    return response.data;
  }

  async getJobDetail(jobId: string): Promise<Job> {
    const url = buildApiUrl(API_ENDPOINTS.JOB_DETAIL, { id: jobId });
    const response = await this.client.get<Job>(url);
    return response.data;
  }

  // Applications
  async submitSwipeIntent(
    jobId: string,
    action: 'APPLY' | 'DISMISS'
  ): Promise<{ success: boolean; applicationId?: string }> {
    const response = await this.client.post<{
      success: boolean;
      applicationId?: string;
    }>(API_ENDPOINTS.SUBMIT_SWIPE, { jobId, action });
    return response.data;
  }

  async getApplications(): Promise<{ applications: any[] }> {
    const response = await this.client.get<{ applications: any[] }>(
      API_ENDPOINTS.GET_APPLICATIONS
    );
    return response.data;
  }

  async getApplication(applicationId: string): Promise<any> {
    const url = buildApiUrl(API_ENDPOINTS.GET_APPLICATION, { id: applicationId });
    const response = await this.client.get<any>(url);
    return response.data;
  }

  // Profile
  async getProfile(): Promise<Profile> {
    const response = await this.client.get<Profile>(API_ENDPOINTS.GET_PROFILE);
    return response.data;
  }

  async updateProfile(updates: Partial<Profile>): Promise<Profile> {
    const response = await this.client.patch<Profile>(
      API_ENDPOINTS.UPDATE_PROFILE,
      updates
    );
    return response.data;
  }

  async uploadDocument(
    documentType: string,
    fileUri: string
  ): Promise<{ url: string }> {
    // Get presigned URL from backend
    const presignedResponse = await this.client.post<{ uploadUrl: string; fileUrl: string }>(
      API_ENDPOINTS.GET_PRESIGNED_URL,
      { documentType, fileName: fileUri.split('/').pop() }
    );

    // Upload file to S3 (or similar)
    const formData = new FormData();
    formData.append('file', {
      uri: fileUri,
      type: 'application/pdf', // Adjust based on file type
      name: fileUri.split('/').pop(),
    } as any);

    await axios.put(presignedResponse.data.uploadUrl, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });

    return { url: presignedResponse.data.fileUrl };
  }

  // Documents
  async generateZ83(jobId: string): Promise<{ pdfUrl: string }> {
    const response = await this.client.post<{ pdfUrl: string }>(
      API_ENDPOINTS.GENERATE_Z83,
      { jobId }
    );
    return response.data;
  }

  // Notifications
  async registerPushToken(token: string): Promise<void> {
    await this.client.post(API_ENDPOINTS.REGISTER_PUSH_TOKEN, { token });
  }
}

// Export singleton instance
export const apiClient = new APIClient();
