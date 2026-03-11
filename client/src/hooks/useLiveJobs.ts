import { useEffect, useState, useCallback } from 'react';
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
 * Hook to fetch live jobs from JSearch API via tRPC
 */
export function useLiveJobs(filters: JobFilters = {}): UseLiveJobsResult {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // tRPC queries - all enabled to allow manual refetch
  const searchAllQuery = trpc.jobs.searchAll.useQuery(
    { page: currentPage },
    { enabled: false, retry: 1 }
  );

  const searchByTitleQuery = trpc.jobs.searchByTitle.useQuery(
    { title: filters.searchQuery || '', location: filters.location },
    { enabled: false, retry: 1 }
  );

  const searchByLocationQuery = trpc.jobs.searchByLocation.useQuery(
    { location: filters.location || '' },
    { enabled: false, retry: 1 }
  );

  const searchRemoteQuery = trpc.jobs.searchRemote.useQuery(
    undefined,
    { enabled: false, retry: 1 }
  );

  const searchGovernmentQuery = trpc.jobs.searchGovernment.useQuery(
    undefined,
    { enabled: false, retry: 1 }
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

  /**
   * Fetch jobs based on current filters
   */
  const fetchJobs = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      let result;

      if (filters.searchQuery) {
        // Search by title if query provided
        result = await searchByTitleQuery.refetch();
      } else if (filters.government) {
        // Search government jobs
        result = await searchGovernmentQuery.refetch();
      } else if (filters.remote) {
        // Search remote jobs
        result = await searchRemoteQuery.refetch();
      } else if (filters.location) {
        // Search by location
        result = await searchByLocationQuery.refetch();
      } else {
        // Get all jobs
        result = await searchAllQuery.refetch();
      }

      if (result.data?.data) {
        const filteredJobs = filterJobs(result.data.data);
        setJobs(filteredJobs);
        setHasMore(filteredJobs.length > 0);
      } else {
        setError('No jobs found');
        setJobs([]);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch jobs';
      console.error('Error fetching jobs:', err);
      setError(message);
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  }, [filters, filterJobs, searchAllQuery, searchByTitleQuery, searchByLocationQuery, searchRemoteQuery, searchGovernmentQuery]);

  /**
   * Refetch jobs
   */
  const refetch = useCallback(async () => {
    setCurrentPage(1);
    await fetchJobs();
  }, [fetchJobs]);

  /**
   * Load more jobs (pagination)
   */
  const loadMore = useCallback(async () => {
    setCurrentPage(prev => prev + 1);
  }, []);

  // Fetch jobs when filters change
  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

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
