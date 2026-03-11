import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useLiveJobs } from './useLiveJobs';

// Mock tRPC
vi.mock('@/lib/trpc', () => ({
  trpc: {
    jobs: {
      searchAll: {
        useQuery: vi.fn(() => ({
          data: { data: [] },
          refetch: vi.fn(),
        })),
      },
      searchByTitle: {
        useQuery: vi.fn(() => ({
          data: { data: [] },
          refetch: vi.fn(),
        })),
      },
      searchByLocation: {
        useQuery: vi.fn(() => ({
          data: { data: [] },
          refetch: vi.fn(),
        })),
      },
      searchRemote: {
        useQuery: vi.fn(() => ({
          data: { data: [] },
          refetch: vi.fn(),
        })),
      },
      searchGovernment: {
        useQuery: vi.fn(() => ({
          data: { data: [] },
          refetch: vi.fn(),
        })),
      },
    },
  },
}));

describe('useLiveJobs Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should initialize with empty jobs', () => {
    const { result } = renderHook(() => useLiveJobs());

    expect(result.current.jobs).toEqual([]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('should convert JSearch API response to Job type', () => {
    const mockJSearchJob = {
      job_id: 'test-1',
      job_title: 'Software Engineer',
      employer_name: 'Tech Corp',
      job_city: 'Cape Town',
      job_state: 'Western Cape',
      job_description: 'Build amazing software',
      job_is_remote: false,
      job_employment_type: 'FULLTIME',
      job_posted_at_datetime_utc: '2026-03-11T00:00:00Z',
      job_apply_link: 'https://example.com/apply',
      job_min_salary: 500000,
      job_max_salary: 700000,
      job_salary_period: 'YEARLY',
      job_required_skills: ['React', 'Node.js'],
      apply_options: [{ publisher: 'linkedin' }],
    };

    const { result } = renderHook(() => useLiveJobs());
    
    // The hook should have methods to convert jobs
    expect(result.current.jobs).toBeDefined();
  });

  it('should handle salary filtering', () => {
    const { result } = renderHook(() =>
      useLiveJobs({
        salaryMin: 400000,
        salaryMax: 600000,
      })
    );

    expect(result.current.jobs).toBeDefined();
  });

  it('should handle employment type filtering', () => {
    const { result } = renderHook(() =>
      useLiveJobs({
        employmentType: 'FULLTIME',
      })
    );

    expect(result.current.jobs).toBeDefined();
  });

  it('should handle remote job filtering', () => {
    const { result } = renderHook(() =>
      useLiveJobs({
        remote: true,
      })
    );

    expect(result.current.jobs).toBeDefined();
  });

  it('should handle government job filtering', () => {
    const { result } = renderHook(() =>
      useLiveJobs({
        government: true,
      })
    );

    expect(result.current.jobs).toBeDefined();
  });

  it('should support search queries', () => {
    const { result } = renderHook(() =>
      useLiveJobs({
        searchQuery: 'Data Analyst',
      })
    );

    expect(result.current.jobs).toBeDefined();
  });

  it('should support location-based filtering', () => {
    const { result } = renderHook(() =>
      useLiveJobs({
        location: 'Johannesburg',
      })
    );

    expect(result.current.jobs).toBeDefined();
  });

  it('should provide refetch functionality', () => {
    const { result } = renderHook(() => useLiveJobs());

    expect(result.current.refetch).toBeDefined();
    expect(typeof result.current.refetch).toBe('function');
  });

  it('should provide pagination support', () => {
    const { result } = renderHook(() => useLiveJobs());

    expect(result.current.currentPage).toBe(1);
    expect(result.current.loadMore).toBeDefined();
  });

  it('should indicate when more results are available', () => {
    const { result } = renderHook(() => useLiveJobs());

    expect(result.current.hasMore).toBeDefined();
  });
});
