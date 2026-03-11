/**
 * Jobs API Service
 * Fetches job data from the Smart83 Scraper microservice
 */

export interface Job {
  id: string;
  title: string;
  employer: string;
  location: string;
  salary: string;
  description: string;
  url: string;
  source: string;
  isGovernment: boolean;
  requiresZ83: boolean;
  isVerified: boolean;
  qualifications: string[];
  applicationDeadline?: string;
  postedAt?: string;
  scrapedAt?: string;
  isRemote?: boolean;
  employmentType?: string;
}

interface JobsResponse {
  success: boolean;
  count: number;
  jobs: Job[];
}

interface StatsResponse {
  success: boolean;
  stats: {
    totalJobs: number;
    governmentJobs: number;
    z83Jobs: number;
    jobsBySource: Record<string, number>;
    lastScraped: string;
  };
}

// API base URL - can be configured via environment variable
const API_BASE_URL = import.meta.env.VITE_SCRAPER_API_URL || 'http://localhost:3001';

/**
 * Fetch jobs with optional filters
 */
export async function fetchJobs(filters?: {
  source?: string;
  location?: string;
  isGovernment?: boolean;
  requiresZ83?: boolean;
}): Promise<Job[]> {
  try {
    const params = new URLSearchParams();

    if (filters?.source) params.append('source', filters.source);
    if (filters?.location) params.append('location', filters.location);
    if (filters?.isGovernment !== undefined)
      params.append('isGovernment', String(filters.isGovernment));
    if (filters?.requiresZ83 !== undefined)
      params.append('requiresZ83', String(filters.requiresZ83));

    const url = `${API_BASE_URL}/api/jobs${params.toString() ? '?' + params.toString() : ''}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });

    if (!response.ok) {
      console.warn(`API error: ${response.status}`);
      return [];
    }

    const data: JobsResponse = await response.json();

    if (!data.success) {
      console.warn('API returned error');
      return [];
    }

    return data.jobs || [];
  } catch (error) {
    console.warn('Error fetching jobs from API:', error);
    // Return empty array on error - UI will handle gracefully with mock data
    return [];
  }
}

/**
 * Fetch a specific job by ID
 */
export async function fetchJobById(jobId: string): Promise<Job | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/jobs/${jobId}`);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();

    if (!data.success) {
      throw new Error('API returned error');
    }

    return data.job;
  } catch (error) {
    console.error('Error fetching job:', error);
    return null;
  }
}

/**
 * Search jobs by keyword
 */
export async function searchJobs(query: string): Promise<Job[]> {
  try {
    if (query.length < 2) {
      return [];
    }

    const response = await fetch(
      `${API_BASE_URL}/api/search?q=${encodeURIComponent(query)}`
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data: JobsResponse = await response.json();

    if (!data.success) {
      throw new Error('API returned error');
    }

    return data.jobs;
  } catch (error) {
    console.error('Error searching jobs:', error);
    return [];
  }
}

/**
 * Fetch scraper statistics
 */
export async function fetchStats(): Promise<StatsResponse['stats'] | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/stats`);

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data: StatsResponse = await response.json();

    if (!data.success) {
      throw new Error('API returned error');
    }

    return data.stats;
  } catch (error) {
    console.error('Error fetching stats:', error);
    return null;
  }
}

/**
 * Check API health
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return response.ok;
  } catch (error) {
    console.error('API health check failed:', error);
    return false;
  }
}
