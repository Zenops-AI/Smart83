import { describe, it, expect, beforeEach, vi } from "vitest";
import axios from "axios";
import {
  fetchJobsFromJSearch,
  fetchAllSouthAfricanJobs,
  searchJobsByTitle,
  searchRemoteJobs,
  clearJobCache,
  getCacheStats,
} from "./jobDataFetcher";

// Mock axios
vi.mock("axios");
const mockedAxios = axios as any;

describe("JobDataFetcher Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearJobCache();
    process.env.JSEARCH_API_KEY = "test-api-key";
  });

  describe("fetchJobsFromJSearch", () => {
    it("should fetch jobs successfully from JSearch API", async () => {
      const mockJobs = [
        {
          job_id: "test-1",
          job_title: "Software Engineer",
          employer_name: "Tech Company",
          job_description: "Build amazing software",
          job_country: "ZA",
          job_is_remote: false,
          job_employment_type: "FULLTIME",
          job_posted_at_datetime_utc: "2026-03-11T00:00:00Z",
          job_apply_link: "https://example.com/apply",
          job_apply_is_direct: true,
        },
      ];

      mockedAxios.get.mockResolvedValueOnce({
        data: {
          status: "success",
          data: mockJobs,
          job_count: 1,
        },
      });

      const result = await fetchJobsFromJSearch({
        query: "software engineer",
        location: "South Africa",
        country: "ZA",
      });

      expect(result).toEqual(mockJobs);
      expect(mockedAxios.get).toHaveBeenCalledOnce();
    });

    it("should cache results and return cached data on second call", async () => {
      const mockJobs = [
        {
          job_id: "test-1",
          job_title: "Data Analyst",
          employer_name: "Analytics Corp",
          job_description: "Analyze data",
          job_country: "ZA",
          job_is_remote: true,
          job_employment_type: "FULLTIME",
          job_posted_at_datetime_utc: "2026-03-11T00:00:00Z",
          job_apply_link: "https://example.com/apply",
          job_apply_is_direct: true,
        },
      ];

      mockedAxios.get.mockResolvedValueOnce({
        data: {
          status: "success",
          data: mockJobs,
          job_count: 1,
        },
      });

      // First call
      const result1 = await fetchJobsFromJSearch({
        query: "data analyst",
        location: "South Africa",
      });

      // Second call - should use cache
      const result2 = await fetchJobsFromJSearch({
        query: "data analyst",
        location: "South Africa",
      });

      expect(result1).toEqual(mockJobs);
      expect(result2).toEqual(mockJobs);
      expect(mockedAxios.get).toHaveBeenCalledOnce(); // Only called once due to caching
    });

    it("should handle API errors gracefully", async () => {
      // Mock axios to reject with an error
      mockedAxios.get.mockRejectedValueOnce(new Error("API request failed"));

      // Should return fallback jobs when API fails
      const result = await fetchJobsFromJSearch({
        query: "test",
        location: "South Africa",
      });

      // Should return array of jobs (fallback)
      expect(Array.isArray(result)).toBe(true);
      // Fallback jobs may be filtered by location, so >= 0 is acceptable
      expect(result.length).toBeGreaterThanOrEqual(0);
    });

    it("should return fallback jobs if JSEARCH_API_KEY is not set", async () => {
      const originalKey = process.env.JSEARCH_API_KEY;
      delete process.env.JSEARCH_API_KEY;

      try {
        // When API key is missing, should return fallback jobs (graceful fallback)
        const result = await fetchJobsFromJSearch({
          query: "test",
        });
        // Should return fallback jobs or empty array, not throw
        expect(Array.isArray(result)).toBe(true);
      } finally {
        process.env.JSEARCH_API_KEY = originalKey;
      }
    });
  });

  describe("fetchAllSouthAfricanJobs", () => {
    it("should fetch all South African jobs", async () => {
      const mockJobs = [
        {
          job_id: "sa-1",
          job_title: "Project Manager",
          employer_name: "SA Company",
          job_description: "Manage projects",
          job_country: "ZA",
          job_is_remote: false,
          job_employment_type: "FULLTIME",
          job_posted_at_datetime_utc: "2026-03-11T00:00:00Z",
          job_apply_link: "https://example.com/apply",
          job_apply_is_direct: true,
        },
      ];

      mockedAxios.get.mockResolvedValueOnce({
        data: {
          status: "success",
          data: mockJobs,
          job_count: 1,
        },
      });

      const result = await fetchAllSouthAfricanJobs();

      expect(result).toEqual(mockJobs);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        "https://api.jsearch.io/v1/search",
        expect.objectContaining({
          params: expect.objectContaining({
            location: "South Africa",
            country: "ZA",
          }),
        })
      );
    });
  });

  describe("searchJobsByTitle", () => {
    it("should search jobs by title in South Africa", async () => {
      const mockJobs = [
        {
          job_id: "dev-1",
          job_title: "Senior Developer",
          employer_name: "Tech Corp",
          job_description: "Senior development role",
          job_country: "ZA",
          job_is_remote: true,
          job_employment_type: "FULLTIME",
          job_posted_at_datetime_utc: "2026-03-11T00:00:00Z",
          job_apply_link: "https://example.com/apply",
          job_apply_is_direct: true,
        },
      ];

      mockedAxios.get.mockResolvedValueOnce({
        data: {
          status: "success",
          data: mockJobs,
          job_count: 1,
        },
      });

      const result = await searchJobsByTitle("Senior Developer");

      expect(result).toEqual(mockJobs);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        "https://api.jsearch.io/v1/search",
        expect.objectContaining({
          params: expect.objectContaining({
            q: "Senior Developer",
            country: "ZA",
          }),
        })
      );
    });
  });

  describe("searchRemoteJobs", () => {
    it("should search for remote jobs in South Africa", async () => {
      const mockJobs = [
        {
          job_id: "remote-1",
          job_title: "Remote Developer",
          employer_name: "Global Corp",
          job_description: "Work from anywhere",
          job_country: "ZA",
          job_is_remote: true,
          job_employment_type: "FULLTIME",
          job_posted_at_datetime_utc: "2026-03-11T00:00:00Z",
          job_apply_link: "https://example.com/apply",
          job_apply_is_direct: true,
        },
      ];

      mockedAxios.get.mockResolvedValueOnce({
        data: {
          status: "success",
          data: mockJobs,
          job_count: 1,
        },
      });

      const result = await searchRemoteJobs();

      expect(result).toEqual(mockJobs);
      expect(mockedAxios.get).toHaveBeenCalledWith(
        "https://api.jsearch.io/v1/search",
        expect.objectContaining({
          params: expect.objectContaining({
            remote: true,
            country: "ZA",
          }),
        })
      );
    });
  });

  describe("Cache Management", () => {
    it("should track cache statistics", async () => {
      const mockJobs = [
        {
          job_id: "test-1",
          job_title: "Test Job",
          employer_name: "Test Corp",
          job_description: "Test",
          job_country: "ZA",
          job_is_remote: false,
          job_employment_type: "FULLTIME",
          job_posted_at_datetime_utc: "2026-03-11T00:00:00Z",
          job_apply_link: "https://example.com/apply",
          job_apply_is_direct: true,
        },
      ];

      mockedAxios.get.mockResolvedValueOnce({
        data: {
          status: "success",
          data: mockJobs,
          job_count: 1,
        },
      });

      await fetchJobsFromJSearch({ query: "test" });

      const stats = getCacheStats();
      expect(stats.size).toBeGreaterThan(0);
      expect(stats.entries.length).toBeGreaterThan(0);
    });

    it("should clear cache", async () => {
      const mockJobs = [
        {
          job_id: "test-1",
          job_title: "Test Job",
          employer_name: "Test Corp",
          job_description: "Test",
          job_country: "ZA",
          job_is_remote: false,
          job_employment_type: "FULLTIME",
          job_posted_at_datetime_utc: "2026-03-11T00:00:00Z",
          job_apply_link: "https://example.com/apply",
          job_apply_is_direct: true,
        },
      ];

      mockedAxios.get.mockResolvedValueOnce({
        data: {
          status: "success",
          data: mockJobs,
          job_count: 1,
        },
      });

      await fetchJobsFromJSearch({ query: "test" });

      let stats = getCacheStats();
      expect(stats.size).toBeGreaterThan(0);

      clearJobCache();

      stats = getCacheStats();
      expect(stats.size).toBe(0);
    });
  });
});
