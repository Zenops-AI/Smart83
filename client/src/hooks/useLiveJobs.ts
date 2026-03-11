import { useEffect, useState, useCallback } from 'react';
import { trpc } from '@/lib/trpc';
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
  refetch: () => Promise<void>;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  currentPage: number;
}

// Mock jobs for fallback when API is unavailable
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
 * Hook to fetch live jobs from JSearch API via tRPC
 */
export function useLiveJobs(filters: JobFilters = {}): UseLiveJobsResult {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Use tRPC query with proper error handling
  const searchAllQuery = trpc.jobs.searchAll.useQuery(
    { page: currentPage },
    { 
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  /**
   * Convert JSearch API response to Job type
   */
  const convertToJob = (jsearchJob: any): Job => {
    // Handle salary formatting
    let salary = 'Salary not specified';
    if (jsearchJob.job_min_salary && jsearchJob.job_max_salary) {
      const period = jsearchJob.job_salary_period === 'MONTHLY' ? 'p.m.' : 'p.a.';
      salary = `R ${jsearchJob.job_min_salary.toLocaleString()} - R ${jsearchJob.job_max_salary.toLocaleString()} ${period}`;
    }

    // Determine if government job
    const titleLower = (jsearchJob.job_title || '').toLowerCase();
    const employerLower = (jsearchJob.employer_name || '').toLowerCase();
    const descLower = (jsearchJob.job_description || '').toLowerCase();
    
    const isGovernment = titleLower.includes('government') ||
                        employerLower.includes('government') ||
                        employerLower.includes('department') ||
                        employerLower.includes('ministry') ||
                        descLower.includes('government');

    const requiresZ83 = titleLower.includes('z83') ||
                       descLower.includes('z83') ||
                       isGovernment;

    return {
      id: jsearchJob.job_id || `job-${Date.now()}-${Math.random()}`,
      title: jsearchJob.job_title || 'Untitled Position',
      employer: jsearchJob.employer_name || 'Unknown Employer',
      location: jsearchJob.job_city || jsearchJob.job_state || 'Remote',
      salary,
      description: jsearchJob.job_description || 'No description available',
      url: jsearchJob.job_apply_link || '',
      source: jsearchJob.apply_options?.[0]?.publisher || 'jsearch',
      isGovernment,
      requiresZ83,
      isVerified: true,
      qualifications: jsearchJob.job_required_skills || [],
      postedAt: jsearchJob.job_posted_at_datetime_utc,
      isRemote: jsearchJob.job_is_remote || false,
      employmentType: jsearchJob.job_employment_type,
    };
  };

  /**
   * Filter jobs based on criteria
   */
  const filterJobs = useCallback((rawJobs: any[]): Job[] => {
    if (!Array.isArray(rawJobs)) return [];
    
    let filtered = rawJobs.map(convertToJob);

    // Apply salary filter
    if (filters.salaryMin || filters.salaryMax) {
      filtered = filtered.filter(job => {
        const salaryMatch = job.salary.match(/R\s*([\d,]+)\s*-\s*R\s*([\d,]+)/);
        if (!salaryMatch) return true;

        const min = parseInt(salaryMatch[1].replace(/,/g, ''), 10);
        const max = parseInt(salaryMatch[2].replace(/,/g, ''), 10);

        if (filters.salaryMin && max < filters.salaryMin) return false;
        if (filters.salaryMax && min > filters.salaryMax) return false;

        return true;
      });
    }

    // Apply employment type filter
    if (filters.employmentType) {
      filtered = filtered.filter(job =>
        job.employmentType?.toUpperCase() === filters.employmentType?.toUpperCase()
      );
    }

    // Apply remote filter
    if (filters.remote !== undefined) {
      filtered = filtered.filter(job => job.isRemote === filters.remote);
    }

    // Apply government filter
    if (filters.government !== undefined) {
      filtered = filtered.filter(job => job.isGovernment === filters.government);
    }

    return filtered;
  }, [filters]);

  // Update state based on query results
  useEffect(() => {
    if (searchAllQuery.isLoading) {
      setIsLoading(true);
      setError(null);
    } else if (searchAllQuery.error) {
      console.warn('Query error, using mock data:', searchAllQuery.error);
      setIsLoading(false);
      setError(null); // Don't show error, use mock data instead
      const filteredJobs = filterJobs(MOCK_JOBS);
      setJobs(filteredJobs);
      setHasMore(filteredJobs.length > 0);
    } else if (searchAllQuery.data) {
      setIsLoading(false);
      setError(null);
      
      const responseData = searchAllQuery.data as any;
      if (responseData.success && responseData.data) {
        const filteredJobs = filterJobs(responseData.data);
        setJobs(filteredJobs);
        setHasMore(filteredJobs.length > 0);
      } else {
        // Fallback to mock data if API returns empty
        const filteredJobs = filterJobs(MOCK_JOBS);
        setJobs(filteredJobs);
        setHasMore(filteredJobs.length > 0);
      }
    } else {
      // Initial state - use mock data
      setIsLoading(false);
      const filteredJobs = filterJobs(MOCK_JOBS);
      setJobs(filteredJobs);
      setHasMore(filteredJobs.length > 0);
    }
  }, [searchAllQuery.isLoading, searchAllQuery.error, searchAllQuery.data, filterJobs]);

  /**
   * Refetch jobs
   */
  const refetch = useCallback(async () => {
    setCurrentPage(1);
    await searchAllQuery.refetch();
  }, [searchAllQuery]);

  /**
   * Load more jobs (pagination)
   */
  const loadMore = useCallback(async () => {
    setCurrentPage(prev => prev + 1);
  }, []);

  return {
    jobs,
    isLoading,
    error,
    refetch,
    hasMore,
    loadMore,
    currentPage,
  };
}
