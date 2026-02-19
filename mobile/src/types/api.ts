// API Contract Types for Smart83

export interface User {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name?: string;
}

export interface Job {
  id: string;
  title: string;
  company: string;
  salary: {
    min: number;
    max: number;
    currency: string;
  };
  location: {
    city: string;
    province: string;
  };
  complianceBadges: string[];
  description: string;
  requirements: string[];
  closingDate: string;
  requiresZ83: boolean;
}

export interface JobFeedResponse {
  jobs: Job[];
  hasMore: boolean;
}

export interface Profile {
  userId: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    idNumber: string;
    dateOfBirth: string;
    gender: string;
    email: string;
    phone: string;
  };
  address: {
    street: string;
    city: string;
    province: string;
    postalCode: string;
  };
  education: Array<{
    id: string;
    institution: string;
    qualification: string;
    yearCompleted: number;
  }>;
  experience: Array<{
    id: string;
    company: string;
    position: string;
    startDate: string;
    endDate?: string;
    current: boolean;
  }>;
  documents: {
    [key: string]: Document;
  };
  completionPercentage: number;
}

export interface Document {
  id: string;
  type: 'id' | 'certificate' | 'cv' | 'other';
  name: string;
  url?: string;
  status: 'uploading' | 'verified' | 'expired' | 'rejected';
  uploadedAt?: string;
  expiryDate?: string;
}

export interface SwipeIntent {
  id: string;
  jobId: string;
  action: 'APPLY' | 'DISMISS';
  timestamp: string;
  status: 'pending' | 'syncing' | 'synced' | 'failed';
  retryCount: number;
}

export interface ApplicationStatus {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  status: 'submitted' | 'viewed' | 'shortlisted' | 'rejected' | 'interview';
  submittedAt: string;
  updatedAt: string;
}

export interface ApiError {
  code: string;
  message: string;
  needsUserInput?: boolean;
  field?: string;
}
