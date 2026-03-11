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
 * Hook to fetch live jobs from JSearch API with filtering
 */
export function useLiveJobs(filters: JobFilters = {}): UseLiveJobsResult {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // tRPC queries
  const searchAllQuery = trpc.jobs.searchAll.useQuery(
    { page: currentPage },
    { enabled: false }
  );

  const searchByTitleQuery = trpc.jobs.searchByTitle.useQuery(
    { title: filters.searchQuery || '', location: filters.location },
    { enabled: false }
  );

  const searchByLocationQuery = trpc.jobs.searchByLocation.useQuery(
    { location: filters.location || '' },
    { enabled: false }
  );

  const searchRemoteQuery = trpc.jobs.searchRemote.useQuery(
    undefined,
    { enabled: false }
  );

  const searchGovernmentQuery = trpc.jobs.searchGovernment.useQuery(
    undefined,
    { enabled: false }
  );

  /**
   * Convert JSearch API response to Job type
   */
  const convertToJob = (jsearchJob: any): Job => {
    const salary = jsearchJob.job_salary_period === 'MONTHLY'
      ? `R ${jsearchJob.job_min_salary?.toLocaleString() || 'N/A'} - R ${jsearchJob.job_max_salary?.toLocaleString() || 'N/A'} p.m.`
      : `R ${jsearchJob.job_min_salary?.toLocaleString() || 'N/A'} - R ${jsearchJob.job_max_salary?.toLocaleString() || 'N/A'} p.a.`;

    return {
      id: jsearchJob.job_id,
      title: jsearchJob.job_title,
      employer: jsearchJob.employer_name,
      location: jsearchJob.job_city || jsearchJob.job_state || 'Remote',
      salary: jsearchJob.job_min_salary ? salary : 'Salary not specified',
      description: jsearchJob.job_description || '',
      url: jsearchJob.job_apply_link,
      source: jsearchJob.apply_options?.[0]?.publisher || 'jsearch',
      isGovernment: jsearchJob.job_title.toLowerCase().includes('government') ||
                   jsearchJob.employer_name.toLowerCase().includes('government') ||
                   jsearchJob.employer_name.toLowerCase().includes('department'),
      requiresZ83: jsearchJob.job_title.toLowerCase().includes('z83') ||
                  jsearchJob.job_description?.toLowerCase().includes('z83') ||
                  jsearchJob.employer_name.toLowerCase().includes('government'),
      isVerified: true,
      qualifications: jsearchJob.job_required_skills || [],
      postedAt: jsearchJob.job_posted_at_datetime_utc,
      isRemote: jsearchJob.job_is_remote,
      employmentType: jsearchJob.job_employment_type,
    };
  };

  /**
   * Filter jobs based on criteria
   */
  const filterJobs = useCallback((rawJobs: any[]): Job[] => {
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
      setError(message);
      toast.error(`Error loading jobs: ${message}`);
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
