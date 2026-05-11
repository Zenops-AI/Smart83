import axios, { AxiosError } from 'axios';
import { getFallbackJobs } from './jobDataFallback';

export interface JobSearchParams {
  query?: string;
  location?: string;
  page?: number;
  country?: string;
  employment_type?: 'FULLTIME' | 'PARTTIME' | 'CONTRACT' | 'TEMPORARY';
  remote?: boolean;
}

export interface JobListing {
  job_id: string;
  job_title: string;
  employer_name: string;
  employer_logo?: string;
  employer_website?: string;
  job_description: string;
  job_city?: string;
  job_state?: string;
  job_country: string;
  job_is_remote: boolean;
  job_employment_type: string;
  job_posted_at_datetime_utc: string;
  job_min_salary?: number;
  job_max_salary?: number;
  job_salary_currency?: string;
  job_salary_period?: string;
  job_apply_link: string;
  job_apply_is_direct: boolean;
  apply_options?: Array<{
    publisher: string;
    apply_link: string;
    is_direct: boolean;
  }>;
  job_required_skills?: string[];
  job_highlights?: {
    Qualifications?: string[];
    Responsibilities?: string[];
    Benefits?: string[];
  };
}

export interface JSearchResponse {
  status: string;
  request_id: string;
  parameters: JobSearchParams;
  data: JobListing[];
  job_count: number;
}

// API key is read at runtime to support dynamic env changes
const JSEARCH_BASE_URL = 'https://api.jsearch.io/v1/search';

// Cache for job listings to reduce API calls
const jobCache = new Map<string, { data: JobListing[]; timestamp: number }>();
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

function getCacheKey(params: JobSearchParams): string {
  return JSON.stringify({
    query: params.query || 'all',
    location: params.location || 'South Africa',
    country: params.country || 'ZA',
    employment_type: params.employment_type,
    remote: params.remote,
  });
}

function isCacheValid(timestamp: number): boolean {
  return Date.now() - timestamp < CACHE_DURATION;
}

export async function fetchJobsFromJSearch(
  params: JobSearchParams
): Promise<JobListing[]> {
  const apiKey = process.env.JSEARCH_API_KEY;
  if (!apiKey) {
    throw new Error('JSEARCH_API_KEY environment variable is not set');
  }

  const cacheKey = getCacheKey(params);
  const cached = jobCache.get(cacheKey);

  if (cached && isCacheValid(cached.timestamp)) {
    console.log('[JobDataFetcher] Returning cached jobs for:', cacheKey);
    return cached.data;
  }

  try {
    console.log('[JobDataFetcher] Fetching jobs from JSearch API:', {
      query: params.query,
      location: params.location,
      country: params.country,
    });

    const response = await axios.get<JSearchResponse>(JSEARCH_BASE_URL, {
      headers: {
        apikey: apiKey,
      },
      params: {
        q: params.query || 'jobs',
        location: params.location || 'South Africa',
        page: params.page || 1,
        country: params.country || 'ZA',
        employment_type: params.employment_type,
        remote: params.remote,
      },
      timeout: 30000, // 30 second timeout
    });

    if (response.data.status === 'success' && response.data.data) {
      const jobs = response.data.data;
      
      // Cache the results
      jobCache.set(cacheKey, {
        data: jobs,
        timestamp: Date.now(),
      });

      console.log(`[JobDataFetcher] Successfully fetched ${jobs.length} jobs`);
      return jobs;
    } else {
      console.warn('[JobDataFetcher] Unexpected response status:', response.data.status);
      return [];
    }
  } catch (error) {
    const axiosError = error as AxiosError;
    console.error('[JobDataFetcher] Error fetching jobs:', {
      status: axiosError.response?.status,
      message: axiosError.message,
      data: axiosError.response?.data,
    });

    // Return cached data if available, even if expired
    if (cached) {
      console.log('[JobDataFetcher] Returning expired cache due to error');
      return cached.data;
    }

    // Fallback to local job data when API is unavailable
    console.log('[JobDataFetcher] JSearch API unavailable, using fallback jobs');
    const fallbackJobs = getFallbackJobs(params.location);
    console.log('[JobDataFetcher] Got', fallbackJobs.length, 'fallback jobs');
    
    // Cache the fallback data
    jobCache.set(cacheKey, {
      data: fallbackJobs,
      timestamp: Date.now(),
    });
    console.log('[JobDataFetcher] Cached', fallbackJobs.length, 'fallback jobs');
    
    return fallbackJobs;
  }
}

/**
 * Fetch all open South African jobs
 */
export async function fetchAllSouthAfricanJobs(
  page: number = 1
): Promise<JobListing[]> {
  console.log('[fetchAllSouthAfricanJobs] Fetching jobs for page:', page);
  const jobs = await fetchJobsFromJSearch({
    query: 'jobs',
    location: 'South Africa',
    country: 'ZA',
    page,
  });
  console.log('[fetchAllSouthAfricanJobs] Returned', jobs.length, 'jobs');
  return jobs;
}

/**
 * Search for jobs by title in South Africa
 */
export async function searchJobsByTitle(
  jobTitle: string,
  location?: string
): Promise<JobListing[]> {
  return fetchJobsFromJSearch({
    query: jobTitle,
    location: location || 'South Africa',
    country: 'ZA',
  });
}

/**
 * Search for jobs by location in South Africa
 */
export async function searchJobsByLocation(
  location: string
): Promise<JobListing[]> {
  return fetchJobsFromJSearch({
    query: 'jobs',
    location,
    country: 'ZA',
  });
}

/**
 * Search for remote jobs in South Africa
 */
export async function searchRemoteJobs(): Promise<JobListing[]> {
  return fetchJobsFromJSearch({
    query: 'remote jobs',
    location: 'South Africa',
    country: 'ZA',
    remote: true,
  });
}

/**
 * Search for government jobs in South Africa
 */
export async function searchGovernmentJobs(): Promise<JobListing[]> {
  return fetchJobsFromJSearch({
    query: 'government jobs',
    location: 'South Africa',
    country: 'ZA',
  });
}

/**
 * Clear the job cache
 */
export function clearJobCache(): void {
  jobCache.clear();
  console.log('[JobDataFetcher] Job cache cleared');
}

/**
 * Get cache statistics
 */
export function getCacheStats(): { size: number; entries: string[] } {
  return {
    size: jobCache.size,
    entries: Array.from(jobCache.keys()),
  };
}
