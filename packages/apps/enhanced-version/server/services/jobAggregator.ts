/**
 * Job Aggregator Service
 * Combines jobs from multiple sources: JSearch, Indeed, LinkedIn, and Python scraper
 * Deduplicates jobs and provides unified interface
 */

import type { JobListing } from './jobDataFetcher';
import { fetchAllSouthAfricanJobs, searchJobsByTitle } from './jobDataFetcher';
import { FALLBACK_SA_JOBS } from './jobDataFallback';

export interface AggregatedJobResult {
  jobs: JobListing[];
  sources: {
    jsearch: number;
    indeed: number;
    linkedin: number;
    scraper: number;
    fallback: number;
  };
  total: number;
  deduplicatedCount: number;
}

/**
 * Deduplicate jobs based on title and employer
 */
function deduplicateJobs(jobs: JobListing[]): JobListing[] {
  const seen = new Set<string>();
  const deduplicated: JobListing[] = [];

  for (const job of jobs) {
    // Create a unique key based on job title and employer
    const key = `${job.job_title.toLowerCase()}_${job.employer_name.toLowerCase()}`;
    
    if (!seen.has(key)) {
      seen.add(key);
      deduplicated.push(job);
    }
  }

  return deduplicated;
}

/**
 * Fetch jobs from Indeed API (via RapidAPI)
 * Returns empty array if API is unavailable
 */
async function fetchFromIndeed(location: string = 'South Africa'): Promise<JobListing[]> {
  try {
    const indeedApiKey = process.env.INDEED_API_KEY;
    if (!indeedApiKey) {
      console.log('[JobAggregator] Indeed API key not configured');
      return [];
    }

    console.log('[JobAggregator] Fetching from Indeed API for location:', location);
    
    // Indeed API endpoint (would require RapidAPI subscription)
    // This is a placeholder for the actual implementation
    const response = await fetch('https://indeed-api.example.com/jobs', {
      headers: {
        'X-API-Key': indeedApiKey,
      },
      signal: AbortSignal.timeout(10000), // 10 second timeout
    });

    if (!response.ok) {
      console.warn('[JobAggregator] Indeed API returned status:', response.status);
      return [];
    }

    const data = await response.json();
    console.log('[JobAggregator] Got', data.jobs?.length || 0, 'jobs from Indeed');
    
    return data.jobs || [];
  } catch (error) {
    console.error('[JobAggregator] Error fetching from Indeed:', error instanceof Error ? error.message : error);
    return [];
  }
}

/**
 * Fetch jobs from LinkedIn (via web scraping or API)
 * Returns empty array if unavailable
 */
async function fetchFromLinkedIn(location: string = 'South Africa'): Promise<JobListing[]> {
  try {
    const linkedinApiKey = process.env.LINKEDIN_API_KEY;
    if (!linkedinApiKey) {
      console.log('[JobAggregator] LinkedIn API key not configured');
      return [];
    }

    console.log('[JobAggregator] Fetching from LinkedIn for location:', location);
    
    // LinkedIn API endpoint
    const response = await fetch('https://api.linkedin.com/v2/jobs', {
      headers: {
        'Authorization': `Bearer ${linkedinApiKey}`,
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.warn('[JobAggregator] LinkedIn API returned status:', response.status);
      return [];
    }

    const data = await response.json();
    console.log('[JobAggregator] Got', data.jobs?.length || 0, 'jobs from LinkedIn');
    
    return data.jobs || [];
  } catch (error) {
    console.error('[JobAggregator] Error fetching from LinkedIn:', error instanceof Error ? error.message : error);
    return [];
  }
}

/**
 * Fetch jobs from Python scraper
 * Scrapes PNet, CareerJunction, and other SA job boards
 */
async function fetchFromPythonScraper(location: string = 'South Africa'): Promise<JobListing[]> {
  try {
    const scraperUrl = process.env.PYTHON_SCRAPER_URL;
    if (!scraperUrl) {
      console.log('[JobAggregator] Python scraper URL not configured');
      return [];
    }

    console.log('[JobAggregator] Fetching from Python scraper for location:', location);
    
    const response = await fetch(`${scraperUrl}/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ location, limit: 50 }),
      signal: AbortSignal.timeout(30000), // 30 second timeout for scraper
    });

    if (!response.ok) {
      console.warn('[JobAggregator] Scraper returned status:', response.status);
      return [];
    }

    const data = await response.json();
    console.log('[JobAggregator] Got', data.jobs?.length || 0, 'jobs from Python scraper');
    
    return data.jobs || [];
  } catch (error) {
    console.error('[JobAggregator] Error fetching from Python scraper:', error instanceof Error ? error.message : error);
    return [];
  }
}

/**
 * Aggregate jobs from all available sources
 */
export async function aggregateJobsFromAllSources(
  location: string = 'South Africa',
  limit: number = 100
): Promise<AggregatedJobResult> {
  console.log('[JobAggregator] Aggregating jobs from all sources for location:', location);

  const allJobs: JobListing[] = [];
  const sources = {
    jsearch: 0,
    indeed: 0,
    linkedin: 0,
    scraper: 0,
    fallback: 0,
  };

  try {
    // Fetch from JSearch (primary source)
    const jsearchJobs = await fetchAllSouthAfricanJobs();
    allJobs.push(...jsearchJobs);
    sources.jsearch = jsearchJobs.length;
    console.log('[JobAggregator] JSearch provided', jsearchJobs.length, 'jobs');
  } catch (error) {
    console.error('[JobAggregator] JSearch fetch failed:', error);
  }

  try {
    // Fetch from Indeed
    const indeedJobs = await fetchFromIndeed(location);
    allJobs.push(...indeedJobs);
    sources.indeed = indeedJobs.length;
  } catch (error) {
    console.error('[JobAggregator] Indeed fetch failed:', error);
  }

  try {
    // Fetch from LinkedIn
    const linkedinJobs = await fetchFromLinkedIn(location);
    allJobs.push(...linkedinJobs);
    sources.linkedin = linkedinJobs.length;
  } catch (error) {
    console.error('[JobAggregator] LinkedIn fetch failed:', error);
  }

  try {
    // Fetch from Python scraper
    const scraperJobs = await fetchFromPythonScraper(location);
    allJobs.push(...scraperJobs);
    sources.scraper = scraperJobs.length;
  } catch (error) {
    console.error('[JobAggregator] Scraper fetch failed:', error);
  }

  // If no jobs found, use fallback
  if (allJobs.length === 0) {
    console.log('[JobAggregator] No jobs found from any source, using fallback');
    allJobs.push(...FALLBACK_SA_JOBS);
    sources.fallback = FALLBACK_SA_JOBS.length;
  }

  // Deduplicate jobs
  const deduplicatedJobs = deduplicateJobs(allJobs);
  const deduplicatedCount = allJobs.length - deduplicatedJobs.length;

  // Limit results
  const limitedJobs = deduplicatedJobs.slice(0, limit);

  console.log('[JobAggregator] Aggregation complete:', {
    total: allJobs.length,
    deduplicated: deduplicatedCount,
    final: limitedJobs.length,
    sources,
  });

  return {
    jobs: limitedJobs,
    sources,
    total: allJobs.length,
    deduplicatedCount,
  };
}

/**
 * Search jobs across all sources
 */
export async function searchJobsAcrossAllSources(
  query: string,
  location?: string
): Promise<AggregatedJobResult> {
  console.log('[JobAggregator] Searching across all sources for:', query);

  const allJobs: JobListing[] = [];
  const sources = {
    jsearch: 0,
    indeed: 0,
    linkedin: 0,
    scraper: 0,
    fallback: 0,
  };

  try {
    // Search in JSearch
    const jsearchJobs = await searchJobsByTitle(query, location);
    allJobs.push(...jsearchJobs);
    sources.jsearch = jsearchJobs.length;
  } catch (error) {
    console.error('[JobAggregator] JSearch search failed:', error);
  }

  // For other sources, we would implement similar search functionality
  // For now, they're not implemented

  // Deduplicate
  const deduplicatedJobs = deduplicateJobs(allJobs);
  const deduplicatedCount = allJobs.length - deduplicatedJobs.length;

  return {
    jobs: deduplicatedJobs,
    sources,
    total: allJobs.length,
    deduplicatedCount,
  };
}
