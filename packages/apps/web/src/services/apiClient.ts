import { LoginRequest, AuthResponse, JobFeedResponse, ApplicationModel, ProfileModel } from '@smart83/shared-types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

class ApiClient {
  private token: string | null = localStorage.getItem('auth_token');

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      ...(this.token ? { 'Authorization': `Bearer ${this.token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(url, { ...options, headers });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'An unknown error occurred' }));
      throw new Error(error.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  setToken(token: string) {
    this.token = token;
    localStorage.setItem('auth_token', token);
  }

  clearToken() {
    this.token = null;
    localStorage.removeItem('auth_token');
  }

  // Auth
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const data = await this.request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
    this.setToken(data.token);
    return data;
  }

  // Jobs
  async getJobFeed(limit: number = 10): Promise<JobFeedResponse> {
    return this.request<JobFeedResponse>(`/api/jobs?limit=${limit}`);
  }

  // Applications
  async getApplications(): Promise<ApplicationModel[]> {
    return this.request<ApplicationModel[]>('/api/applications');
  }

  // Profile
  async getProfile(): Promise<ProfileModel> {
    return this.request<ProfileModel>('/api/profile');
  }

  async updateProfile(updates: Partial<ProfileModel>): Promise<ProfileModel> {
    return this.request<ProfileModel>('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }
}

export const apiClient = new ApiClient();
