import { useState, useCallback, useEffect, useMemo } from 'react';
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
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // tRPC query to fetch all jobs
  const { data: jobsData, isLoading: isFetching, error: fetchError } = trpc.jobs.searchAll.useQuery(
    { page: currentPage },
    { retry: 2 }
  );

  /**
   * Convert JSearch API job to Job type
   * Handles both JSearch API format and fallback job format
   */
  const convertToJob = useCallback((dbJob: any): Job => {
    // Safety check for null/undefined
    if (!dbJob) {
      return {
        id: `job-${Date.now()}-${Math.random()}`,
        title: 'Untitled Position',
        employer: 'Unknown Employer',
        location: 'South Africa',
        salary: 'Salary not specified',
        description: 'No description available',
        url: '',
        source: 'smart83-db',
        isGovernment: false,
        requiresZ83: false,
        isVerified: true,
        qualifications: [],
        postedAt: undefined,
        isRemote: false,
        employmentType: undefined,
      };
    }
    
    // Handle JSearch API format
    const employer = dbJob.employer_name || dbJob.company || 'Unknown Employer';
    const title = dbJob.job_title || dbJob.title || 'Untitled Position';
    const location = dbJob.job_city || dbJob.job_state || dbJob.location || 'South Africa';
    const description = dbJob.job_description || dbJob.description || 'No description available';
    
    // Format salary
    let salary = 'Salary not specified';
    if (dbJob.job_min_salary && dbJob.job_max_salary) {
      salary = `R ${dbJob.job_min_salary.toLocaleString()} - R ${dbJob.job_max_salary.toLocaleString()} p.a.`;
    }
    
    // Determine if government job
    const employerLower = employer.toLowerCase();
    const titleLower = title.toLowerCase();
    
    const isGovernment = employerLower.includes('department') ||
                        employerLower.includes('government') ||
                        employerLower.includes('sars') ||
                        employerLower.includes('treasury') ||
                        employerLower.includes('public service') ||
                        employerLower.includes('parliament');

    const requiresZ83 = isGovernment || titleLower.includes('government');

    return {
      id: dbJob.job_id || dbJob.id?.toString() || `job-${Date.now()}-${Math.random()}`,
      title,
      employer,
      location,
      salary,
      description,
      url: dbJob.job_apply_link || dbJob.externalUrl || '',
      source: dbJob.source || 'smart83-db',
      isGovernment,
      requiresZ83,
      isVerified: true,
      qualifications: dbJob.job_required_skills || [],
      postedAt: dbJob.job_posted_at_datetime_utc || dbJob.createdAt,
      isRemote: dbJob.job_is_remote || false,
      employmentType: dbJob.job_employment_type || undefined,
    };
  }, []);

  /**
   * Filter jobs based on criteria
   */
  const filteredJobs = useMemo(() => {
    if (!Array.isArray(jobsData?.data)) return [];
    
    // Filter out null/undefined jobs and convert
    let filtered = jobsData.data
      .filter((job: any) => job != null)
      .map(convertToJob);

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

    // Apply employment type filter
    if (filters.employmentType) {
      filtered = filtered.filter(job => job.employmentType === filters.employmentType);
    }

    // Apply remote filter
    if (filters.remote !== undefined) {
      filtered = filtered.filter(job => job.isRemote === filters.remote);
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
  }, [jobsData?.data, filters, convertToJob]);

  /**
   * Refetch jobs
   */
  const refetch = useCallback(async () => {
    setCurrentPage(1);
  }, []);

  /**
   * Load more jobs (pagination)
   */
  const loadMore = useCallback(async () => {
    setCurrentPage(prev => prev + 1);
  }, []);

  return {
    jobs: filteredJobs,
    isLoading: isFetching,
    error: fetchError?.message || null,
    refetch,
    hasMore,
    loadMore,
    currentPage,
  };
}
