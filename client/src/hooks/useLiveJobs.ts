import { useState, useCallback, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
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

/**
 * Hook to fetch live jobs from database via tRPC
 */
export function useLiveJobs(filters: JobFilters = {}): UseLiveJobsResult {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // tRPC query to fetch all jobs
  const { data: jobsData, isLoading: isFetching, error: fetchError } = trpc.jobs.searchAll.useQuery(
    { page: currentPage },
    { retry: 2 }
  );

  /**
   * Convert database job to Job type
   */
  const convertToJob = useCallback((dbJob: any): Job => {
    // Determine if government job based on employer name
    const employerLower = (dbJob.company || '').toLowerCase();
    const titleLower = (dbJob.title || '').toLowerCase();
    
    const isGovernment = employerLower.includes('department') ||
                        employerLower.includes('government') ||
                        employerLower.includes('sars') ||
                        employerLower.includes('treasury') ||
                        employerLower.includes('public service');

    const requiresZ83 = isGovernment || titleLower.includes('government');

    return {
      id: dbJob.id?.toString() || `job-${Date.now()}-${Math.random()}`,
      title: dbJob.title || 'Untitled Position',
      employer: dbJob.company || 'Unknown Employer',
      location: dbJob.location || 'South Africa',
      salary: dbJob.salary || 'Salary not specified',
      description: dbJob.description || 'No description available',
      url: dbJob.externalUrl || '',
      source: 'smart83-db',
      isGovernment,
      requiresZ83,
      isVerified: true,
      qualifications: [],
      postedAt: dbJob.createdAt,
      isRemote: false,
      employmentType: undefined,
    };
  }, []);

  /**
   * Filter jobs based on criteria
   */
  const filterJobs = useCallback((rawJobs: any[]): Job[] => {
    if (!Array.isArray(rawJobs)) return [];
    
    let filtered = rawJobs.map(convertToJob);

    // Apply location filter
    if (filters.location) {
      filtered = filtered.filter(job =>
        job.location.toLowerCase().includes(filters.location!.toLowerCase())
      );
    }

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

    // Apply government filter
    if (filters.government !== undefined) {
      filtered = filtered.filter(job => job.isGovernment === filters.government);
    }

    // Apply search query filter
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(query) ||
        job.employer.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [filters, convertToJob]);

  /**
   * Update jobs when data changes
   */
  useEffect(() => {
    if (jobsData?.data) {
      const filteredJobs = filterJobs(jobsData.data);
      setJobs(filteredJobs);
      setHasMore(filteredJobs.length > 0);
      setError(null);
    } else if (fetchError) {
      setError(fetchError.message);
      setJobs([]);
    }
    
    setIsLoading(isFetching);
  }, [jobsData, fetchError, isFetching, filterJobs]);

  /**
   * Refetch jobs
   */
  const refetch = useCallback(async () => {
    setCurrentPage(1);
    setIsLoading(true);
  }, []);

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
