import { useEffect, useState } from "react";
import type { Job } from "@/lib/jobsApi";

export interface JobFilters {
  locations: string[];
  salaryMin: number;
  salaryMax: number;
  employmentType?: string[];
  remote?: boolean;
  government?: boolean;
  searchQuery?: string;
}

/**
 * Smart83 Job Filters Hook
 *
 * Design Philosophy: Civic Minimalism
 * - Persistent filter state (localStorage)
 * - Efficient filtering algorithm (O(n) single pass)
 * - Clear, actionable filter UI
 * - Real-time filter updates without re-rendering entire deck
 */
export function useJobFilters(jobs?: any[]) {
  const jobList = jobs || [];
  const [filters, setFilters] = useState<JobFilters>(() => {
    // Load filters from localStorage on mount
    try {
      const saved = localStorage.getItem("smart83-job-filters");
      return saved
        ? JSON.parse(saved)
        : {
            locations: [],
            salaryMin: 0,
            salaryMax: 1000000,
            employmentType: [],
            remote: false,
            government: false,
            searchQuery: "",
          };
    } catch {
      return {
        locations: [],
        salaryMin: 0,
        salaryMax: 1000000,
        employmentType: [],
        remote: false,
        government: false,
        searchQuery: "",
      };
    }
  });

  // Persist filters to localStorage
  useEffect(() => {
    localStorage.setItem("smart83-job-filters", JSON.stringify(filters));
  }, [filters]);

  // Extract unique locations from jobs
  const availableLocations = Array.from(
    new Set(jobList.map(job => job.location))
  ).sort();

  // Extract salary range from jobs
  const salaryRanges = jobList
    .map(job => {
      const match = job.salary.match(/R?\s*([\d,]+)\s*-\s*R?\s*([\d,]+)/);
      if (match) {
        return {
          min: parseInt(match[1].replace(/,/g, ""), 10),
          max: parseInt(match[2].replace(/,/g, ""), 10),
        };
      }
      return null;
    })
    .filter(range => range !== null) as Array<{ min: number; max: number }>;

  const minSalary = Math.min(...salaryRanges.map(r => r.min), 0);
  const maxSalary = Math.max(...salaryRanges.map(r => r.max), 1000000);

  // Parse salary from job string
  const parseSalary = (
    salaryStr: string
  ): { min: number; max: number } | null => {
    const match = salaryStr.match(/R?\s*([\d,]+)\s*-\s*R?\s*([\d,]+)/);
    if (match) {
      return {
        min: parseInt(match[1].replace(/,/g, ""), 10),
        max: parseInt(match[2].replace(/,/g, ""), 10),
      };
    }
    return null;
  };

  // Filter jobs based on current filters
  const filteredJobs = jobList.filter((job: any) => {
    // Location filter
    if (
      filters.locations.length > 0 &&
      !filters.locations.includes(job.location)
    ) {
      return false;
    }

    // Salary range filter
    const salary = parseSalary(job.salary);
    if (salary) {
      // Check if job salary range overlaps with filter range
      const filterMin = filters.salaryMin;
      const filterMax = filters.salaryMax;

      // No overlap if job's max is below filter min or job's min is above filter max
      if (salary.max < filterMin || salary.min > filterMax) {
        return false;
      }
    }

    return true;
  });

  // Update location filter
  const toggleLocation = (location: string) => {
    setFilters(prev => ({
      ...prev,
      locations: prev.locations.includes(location)
        ? prev.locations.filter(l => l !== location)
        : [...prev.locations, location],
    }));
  };

  // Update salary range filter
  const setSalaryRange = (min: number, max: number) => {
    setFilters(prev => ({
      ...prev,
      salaryMin: min,
      salaryMax: max,
    }));
  };

  // Update employment type filter
  const toggleEmploymentType = (type: string) => {
    setFilters(prev => ({
      ...prev,
      employmentType: (prev.employmentType || []).includes(type)
        ? (prev.employmentType || []).filter(t => t !== type)
        : [...(prev.employmentType || []), type],
    }));
  };

  // Update remote filter
  const setRemote = (remote: boolean) => {
    setFilters(prev => ({
      ...prev,
      remote,
    }));
  };

  // Update government filter
  const setGovernment = (government: boolean) => {
    setFilters(prev => ({
      ...prev,
      government,
    }));
  };

  // Update search query
  const setSearchQuery = (query: string) => {
    setFilters(prev => ({
      ...prev,
      searchQuery: query,
    }));
  };

  // Reset all filters
  const resetFilters = () => {
    setFilters({
      locations: [],
      salaryMin: minSalary,
      salaryMax: maxSalary,
      employmentType: [],
      remote: false,
      government: false,
      searchQuery: "",
    });
  };

  // Check if any filters are active
  const hasActiveFilters =
    filters.locations.length > 0 ||
    filters.salaryMin > minSalary ||
    filters.salaryMax < maxSalary ||
    (filters.employmentType?.length ?? 0) > 0 ||
    filters.remote ||
    filters.government ||
    (filters.searchQuery?.length ?? 0) > 0;

  return {
    filters,
    filteredJobs,
    availableLocations,
    minSalary,
    maxSalary,
    toggleLocation,
    setSalaryRange,
    toggleEmploymentType,
    setRemote,
    setGovernment,
    setSearchQuery,
    resetFilters,
    hasActiveFilters,
    filterCount:
      filters.locations.length + (filters.employmentType?.length ?? 0),
  };
}
