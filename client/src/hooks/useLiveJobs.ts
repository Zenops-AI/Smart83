import type { Job } from '@/lib/jobsApi';

export interface JobFilters {
  location?: string;
  salaryMin?: number;
  salaryMax?: number;
  employmentType?: 'FULLTIME' | 'PARTTIME' | 'CONTRACT' | 'TEMPORARY';
  remote?: boolean;
  government?: boolean;
  searchQuery?: string;
}

export interface UseLiveJobsResult {
  jobs: Job[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
  hasMore: boolean;
  loadMore: () => void;
  currentPage: number;
}

// Mock jobs for South Africa
const MOCK_JOBS: Job[] = [
  {
    id: '1',
    title: 'Data Analyst',
    employer: 'Department of Labour',
    location: 'Pretoria',
    salary: 'R 450,000 - R 550,000 p.a.',
    description: 'Join our analytics team to drive data-driven decision making across government services.',
    url: 'https://example.com/job/1',
    source: 'gov.za',
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    qualifications: ['Excel', 'Python', 'SQL'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Software Engineer',
    employer: 'National Treasury',
    location: 'Cape Town',
    salary: 'R 600,000 - R 750,000 p.a.',
    description: 'Build scalable systems for financial management.',
    url: 'https://example.com/job/2',
    source: 'gov.za',
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    qualifications: ['React', 'Node.js', 'PostgreSQL'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Project Manager',
    employer: 'Acme Corp',
    location: 'Johannesburg',
    salary: 'R 500,000 - R 650,000 p.a.',
    description: 'Lead cross-functional teams in delivering enterprise software solutions.',
    url: 'https://example.com/job/3',
    source: 'indeed',
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    qualifications: ['PMP', 'Leadership'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'UX Designer',
    employer: 'Department of Health',
    location: 'Durban',
    salary: 'R 380,000 - R 480,000 p.a.',
    description: 'Design user-centric interfaces for healthcare systems.',
    url: 'https://example.com/job/4',
    source: 'gov.za',
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    qualifications: ['Figma', 'UX Research', 'Prototyping'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'Systems Administrator',
    employer: 'SARS',
    location: 'Pretoria',
    salary: 'R 420,000 - R 520,000 p.a.',
    description: 'Manage and maintain IT infrastructure for tax administration.',
    url: 'https://example.com/job/5',
    source: 'gov.za',
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    qualifications: ['Windows Server', 'Linux', 'Networking'],
    postedAt: new Date().toISOString(),
  },
];

/**
 * Hook to fetch live jobs - returns mock South African jobs
 */
export function useLiveJobs(_filters?: JobFilters): UseLiveJobsResult {
  return {
    jobs: MOCK_JOBS,
    isLoading: false,
    error: null,
    refetch: () => {},
    hasMore: true,
    loadMore: () => {},
    currentPage: 1,
  };
}
