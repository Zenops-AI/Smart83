import type {
  ApiError,
  ApplicationStatus,
  AuthResponse,
  Job,
  JobFeedResponse,
  LoginRequest,
  Profile,
  RegisterRequest,
} from '../types/api';
import { realJobs } from './realJobsData';

// Simulated network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Use real jobs from Public Service Vacancy Circular
const mockJobs: Job[] = realJobs;

const mockProfile: Profile = {
  userId: 'user_001',
  personalInfo: {
    firstName: '',
    lastName: '',
    idNumber: '',
    dateOfBirth: '',
    gender: '',
    email: 'user@example.com',
    phone: '',
  },
  address: {
    street: '',
    city: '',
    province: '',
    postalCode: '',
  },
  education: [],
  experience: [],
  documents: {},
  completionPercentage: 15,
};

// Mock API Client
class MockApiClient {
  private token: string | null = null;

  // Authentication
  async login(request: LoginRequest): Promise<AuthResponse> {
    await delay(800);
    
    // Simple mock validation
    if (!request.email || !request.password) {
      throw this.createError('INVALID_CREDENTIALS', 'Invalid email or password');
    }

    this.token = 'mock_token_' + Math.random().toString(36);
    
    return {
      user: {
        id: 'user_001',
        email: request.email,
        name: 'Test User',
        createdAt: new Date().toISOString(),
      },
      token: this.token,
      refreshToken: 'mock_refresh_token_' + Math.random().toString(36),
    };
  }

  async register(request: RegisterRequest): Promise<AuthResponse> {
    await delay(1000);
    
    if (!request.email || !request.password) {
      throw this.createError('INVALID_INPUT', 'Email and password are required');
    }

    this.token = 'mock_token_' + Math.random().toString(36);
    
    return {
      user: {
        id: 'user_' + Math.random().toString(36).substr(2, 9),
        email: request.email,
        name: request.name,
        createdAt: new Date().toISOString(),
      },
      token: this.token,
      refreshToken: 'mock_refresh_token_' + Math.random().toString(36),
    };
  }

  // Job Feed
  async getJobFeed(limit: number = 10): Promise<JobFeedResponse> {
    await delay(600);
    
    return {
      jobs: mockJobs.slice(0, limit),
      hasMore: mockJobs.length > limit,
    };
  }

  // Profile
  async getProfile(): Promise<Profile> {
    await delay(400);
    return mockProfile;
  }

  async updateProfile(updates: Partial<Profile>): Promise<Profile> {
    await delay(500);
    // Merge updates
    Object.assign(mockProfile, updates);
    return mockProfile;
  }

  // Swipe Actions
  async submitSwipeIntent(jobId: string, action: 'APPLY' | 'DISMISS'): Promise<{ success: boolean }> {
    await delay(700);
    
    // Simulate occasional "needs user input" error
    if (Math.random() < 0.1 && action === 'APPLY') {
      throw this.createError(
        'NEEDS_USER_INPUT',
        'Please confirm your ID number to proceed',
        true,
        'idNumber'
      );
    }

    return { success: true };
  }

  // Applications
  async getApplications(): Promise<ApplicationStatus[]> {
    await delay(500);
    
    return [
      {
        id: 'app_001',
        jobId: 'job_001',
        jobTitle: 'Senior Software Engineer',
        company: 'Department of Home Affairs',
        status: 'viewed',
        submittedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];
  }

  // Document Upload
  async uploadDocument(file: any, type: string): Promise<{ documentId: string; url: string }> {
    await delay(2000);
    
    return {
      documentId: 'doc_' + Math.random().toString(36).substr(2, 9),
      url: 'https://mock-storage.example.com/documents/' + Date.now(),
    };
  }

  // Helper to create API errors
  private createError(code: string, message: string, needsUserInput = false, field?: string): ApiError {
    return {
      code,
      message,
      needsUserInput,
      field,
    };
  }

  // Set token (for authenticated requests)
  setToken(token: string) {
    this.token = token;
  }

  // Clear token (logout)
  clearToken() {
    this.token = null;
  }
}

export const mockApiClient = new MockApiClient();
