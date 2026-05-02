/**
 * Type Mapping Layer for Smart83 Ecosystem Integration
 * 
 * This file provides type mappings and conversions between:
 * - @smart83/shared-types (standardized ecosystem types)
 * - Internal smart83-enhanced types (JSearch API, scrapers, etc.)
 */

import type { JobModel } from '@smart83/shared-types';
import type { User, Application, Bookmark, Profile } from '@smart83/shared-types';

/**
 * JSearch API Response Format (External)
 * Used by jobDataFetcher.ts when fetching from JSearch API
 */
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

/**
 * Web Scraper Format (Internal)
 * Used by jobScraper.ts when scraping websites
 */
export interface ScrapedJob {
  url: string;
  title: string;
  company: string;
  location: string;
  salary?: {
    min?: number;
    max?: number;
    currency?: string;
  };
  description: string;
  requirements?: string[];
  postedDate?: string;
  closingDate?: string;
  jobType?: string;
  source: string;
}

/**
 * Convert JSearch JobListing to Ecosystem JobModel
 */
export function convertJSearchToJobModel(job: JobListing): JobModel {
  return {
    id: job.job_id,
    title: job.job_title,
    company: job.employer_name,
    salary: {
      min: job.job_min_salary || 0,
      max: job.job_max_salary || 0,
      currency: job.job_salary_currency || 'ZAR',
    },
    location: {
      city: job.job_city || 'South Africa',
      province: job.job_state || 'South Africa',
    },
    complianceBadges: [],
    description: job.job_description,
    requirements: job.job_required_skills || [],
    closingDate: new Date().toISOString(),
    requiresZ83: false,
    postedAt: job.job_posted_at_datetime_utc,
  };
}

/**
 * Convert Scraped Job to Ecosystem JobModel
 */
export function convertScrapedJobToJobModel(job: ScrapedJob): JobModel {
  return {
    id: `scraped-${Date.now()}-${Math.random()}`,
    title: job.title,
    company: job.company,
    salary: {
      min: job.salary?.min || 0,
      max: job.salary?.max || 0,
      currency: job.salary?.currency || 'ZAR',
    },
    location: {
      city: job.location.split(',')[0] || 'South Africa',
      province: job.location.split(',')[1] || 'South Africa',
    },
    complianceBadges: [],
    description: job.description,
    requirements: job.requirements || [],
    closingDate: job.closingDate || new Date().toISOString(),
    requiresZ83: false,
    postedAt: job.postedDate || new Date().toISOString(),
  };
}

/**
 * Batch convert multiple jobs
 */
export function convertJobsToJobModels(
  jobs: JobListing[] | ScrapedJob[],
  type: 'jsearch' | 'scraped'
): JobModel[] {
  if (type === 'jsearch') {
    return (jobs as JobListing[]).map(convertJSearchToJobModel);
  } else {
    return (jobs as ScrapedJob[]).map(convertScrapedJobToJobModel);
  }
}

/**
 * Re-export shared types for convenience
 */
export type { JobModel } from '@smart83/shared-types';
export type { User, Application, Bookmark, Profile } from '@smart83/shared-types';
export { ApplicationStatus, NotificationType } from '@smart83/shared-types';

// Type aliases for backward compatibility
export type UserModel = User;
export type ApplicationModel = Application;
export type BookmarkModel = Bookmark;
export type ProfileModel = Profile;
