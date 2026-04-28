import axios, { AxiosError } from "axios";
import { getFallbackJobs } from "./jobDataFallback";

export interface JobSearchParams {
  query?: string;
  location?: string;
  page?: number;
  country?: string;
  employment_type?: "FULLTIME" | "PARTTIME" | "CONTRACT" | "TEMPORARY";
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
const JSEARCH_BASE_URL = "https://api.jsearch.io/v1/search";

// Cache for job listings to reduce API calls
const jobCache = new Map<string, { data: JobListing[]; timestamp: number }>();
const CACHE_DURATION = 1000 * 60 * 60; // 1 hour

function getCacheKey(params: JobSearchParams): string {
  return JSON.stringify({
    query: params.query || "all",
    location: params.location || "South Africa",
    country: params.country || "ZA",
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
  // Import ENV to get API key
  const { ENV } = await import("../_core/env");
  const apiKey = ENV.jsearchApiKey;
  
  // If no API key, return empty array (will fall back to other sources)
  if (!apiKey) {
    console.warn("JSEARCH_API_KEY not configured, skipping JSearch API");
    return [];
  }

  const cacheKey = getCacheKey(params);
  const cached = jobCache.get(cacheKey);

  if (cached && isCacheValid(cached.timestamp)) {
    return cached.data;
  }

  try {
    const response = await axios.get<JSearchResponse>(JSEARCH_BASE_URL, {
      headers: {
        apikey: apiKey,
      },
      params: {
        q: params.query || "jobs",
        location: params.location || "South Africa",
        page: params.page || 1,
        country: params.country || "ZA",
        employment_type: params.employment_type,
        remote: params.remote,
      },
      timeout: 30000, // 30 second timeout
    });

    if (response.data.status === "success" && response.data.data) {
      const jobs = response.data.data;

      // Cache the results
      jobCache.set(cacheKey, {
        data: jobs,
        timestamp: Date.now(),
      });
      return jobs;
    } else {
      return [];
    }
  } catch (error) {
    const axiosError = error as AxiosError;

    // Return cached data if available, even if expired
    if (cached) {
      return cached.data;
    }

    // Fallback to local job data when API is unavailable
    const fallbackJobs = getFallbackJobs(params.location);

    // Cache the fallback data
    jobCache.set(cacheKey, {
      data: fallbackJobs,
      timestamp: Date.now(),
    });

    return fallbackJobs;
  }
}

/**
 * Fetch all open South African jobs
 */
export async function fetchAllSouthAfricanJobs(
  page: number = 1
): Promise<JobListing[]> {
  const jobs = await fetchJobsFromJSearch({
    query: "jobs",
    location: "South Africa",
    country: "ZA",
    page,
  });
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
    location: location || "South Africa",
    country: "ZA",
  });
}

/**
 * Search for jobs by location in South Africa
 */
export async function searchJobsByLocation(
  location: string
): Promise<JobListing[]> {
  return fetchJobsFromJSearch({
    query: "jobs",
    location,
    country: "ZA",
  });
}

/**
 * Search for remote jobs in South Africa
 */
export async function searchRemoteJobs(): Promise<JobListing[]> {
  return fetchJobsFromJSearch({
    query: "remote jobs",
    location: "South Africa",
    country: "ZA",
    remote: true,
  });
}

/**
 * Search for government jobs in South Africa
 */
export async function searchGovernmentJobs(): Promise<JobListing[]> {
  return fetchJobsFromJSearch({
    query: "government jobs",
    location: "South Africa",
    country: "ZA",
  });
}

/**
 * Clear the job cache
 */
export function clearJobCache(): void {
  jobCache.clear();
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
