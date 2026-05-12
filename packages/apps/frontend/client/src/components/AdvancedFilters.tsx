/**
 * AdvancedFilters Component
 * Advanced job filtering options
 */

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Filter } from 'lucide-react';

interface FilterOptions {
  salary_min: number;
  salary_max: number;
  experience_level: string[];
  job_type: string[];
  location: string[];
  company_size: string[];
  industry: string[];
  keywords: string;
}

interface AdvancedFiltersProps {
  onApply: (filters: FilterOptions) => void;
  onClose: () => void;
}

export function AdvancedFilters({ onApply, onClose }: AdvancedFiltersProps) {
  const [filters, setFilters] = useState<FilterOptions>({
    salary_min: 0,
    salary_max: 1000000,
    experience_level: [],
    job_type: [],
    location: [],
    company_size: [],
    industry: [],
    keywords: '',
  });

  const experienceLevels = ['Entry Level', 'Mid Level', 'Senior', 'Executive'];
  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Temporary'];
  const companySizes = ['Startup', 'Small', 'Medium', 'Large', 'Enterprise'];
  const industries = ['Technology', 'Finance', 'Healthcare', 'Education', 'Government'];

  const handleToggleArray = (key: keyof FilterOptions, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: Array.isArray(prev[key])
        ? (prev[key] as string[]).includes(value)
          ? (prev[key] as string[]).filter((v) => v !== value)
          : [...(prev[key] as string[]), value]
        : [value],
    }));
  };

  const handleApply = () => {
    onApply(filters);
  };

  const handleReset = () => {
    setFilters({
      salary_min: 0,
      salary_max: 1000000,
      experience_level: [],
      job_type: [],
      location: [],
      company_size: [],
      industry: [],
      keywords: '',
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end md:items-center justify-center">
      <Card className="w-full md:w-96 max-h-screen md:max-h-96 overflow-auto rounded-t-lg md:rounded-lg">
        {/* Header */}
        <div className="sticky top-0 bg-white p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Advanced Filters
          </h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          {/* Keywords */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Keywords</label>
            <Input
              placeholder="Search keywords..."
              value={filters.keywords}
              onChange={(e) => setFilters((prev) => ({ ...prev, keywords: e.target.value }))}
            />
          </div>

          {/* Salary Range */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Salary Range</label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={filters.salary_min}
                onChange={(e) => setFilters((prev) => ({ ...prev, salary_min: Number(e.target.value) }))}
              />
              <Input
                type="number"
                placeholder="Max"
                value={filters.salary_max}
                onChange={(e) => setFilters((prev) => ({ ...prev, salary_max: Number(e.target.value) }))}
              />
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Experience Level</label>
            <div className="space-y-2">
              {experienceLevels.map((level) => (
                <label key={level} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={(filters.experience_level as string[]).includes(level)}
                    onChange={() => handleToggleArray('experience_level', level)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-slate-700">{level}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Job Type */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Job Type</label>
            <div className="space-y-2">
              {jobTypes.map((type) => (
                <label key={type} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={(filters.job_type as string[]).includes(type)}
                    onChange={() => handleToggleArray('job_type', type)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-slate-700">{type}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Company Size */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Company Size</label>
            <div className="space-y-2">
              {companySizes.map((size) => (
                <label key={size} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={(filters.company_size as string[]).includes(size)}
                    onChange={() => handleToggleArray('company_size', size)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-slate-700">{size}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Industry */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Industry</label>
            <div className="space-y-2">
              {industries.map((industry) => (
                <label key={industry} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={(filters.industry as string[]).includes(industry)}
                    onChange={() => handleToggleArray('industry', industry)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm text-slate-700">{industry}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white p-4 border-t border-slate-200 flex gap-2">
          <Button
            onClick={handleReset}
            variant="outline"
            className="flex-1"
          >
            Reset
          </Button>
          <Button
            onClick={handleApply}
            className="flex-1 bg-amber-600 hover:bg-amber-700 text-white"
          >
            Apply Filters
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default AdvancedFilters;
