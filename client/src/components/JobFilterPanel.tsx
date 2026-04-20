import React, { useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import type { JobFilters } from "@/hooks/useJobFilters";

interface JobFilterPanelProps {
  filters: JobFilters;
  hasActiveFilters: boolean;
  minSalary: number;
  maxSalary: number;
  onLocationToggle: (location: string) => void;
  onSalaryChange: (min: number, max: number) => void;
  onEmploymentTypeToggle: (type: string) => void;
  onRemoteToggle: (remote: boolean) => void;
  onGovernmentToggle: (government: boolean) => void;
  onSearchChange: (query: string) => void;
  onReset: () => void;
}

// South African provinces
const SA_PROVINCES = [
  "Eastern Cape",
  "Free State",
  "Gauteng",
  "KwaZulu-Natal",
  "Limpopo",
  "Mpumalanga",
  "Northern Cape",
  "North West",
  "Western Cape",
];

const EMPLOYMENT_TYPES = [
  "FULLTIME",
  "PARTTIME",
  "CONTRACT",
  "TEMPORARY",
  "FREELANCE",
];

export function JobFilterPanel({
  filters,
  hasActiveFilters,
  minSalary,
  maxSalary,
  onLocationToggle,
  onSalaryChange,
  onEmploymentTypeToggle,
  onRemoteToggle,
  onGovernmentToggle,
  onSearchChange,
  onReset,
}: JobFilterPanelProps) {
  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    location: true,
    salary: true,
    employment: false,
    special: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const formatSalary = (value: number) => {
    return `R ${(value / 1000).toFixed(0)}k`;
  };

  return (
    <div className="w-full max-w-sm bg-card border border-accent/40 rounded-lg p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">Filters</h3>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onReset}
            className="text-xs text-accent hover:text-accent/80"
          >
            Reset
          </Button>
        )}
      </div>

      {/* Search Query */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Search</label>
        <Input
          type="text"
          placeholder="Job title, skills..."
          value={filters.searchQuery || ""}
          onChange={e => onSearchChange(e.target.value)}
          className="bg-background border-accent/20 text-foreground placeholder:text-foreground/50"
        />
      </div>

      {/* Location Filter */}
      <div className="space-y-2 border-t border-accent/20 pt-4">
        <button
          onClick={() => toggleSection("location")}
          className="flex items-center justify-between w-full text-sm font-medium text-foreground hover:text-accent transition-colors"
        >
          <span>Location</span>
          <ChevronDown
            size={16}
            className={`transition-transform ${expandedSections.location ? "rotate-180" : ""}`}
          />
        </button>
        {expandedSections.location && (
          <div className="space-y-2 mt-2">
            {SA_PROVINCES.map(province => (
              <label
                key={province}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <Checkbox
                  checked={filters.locations.includes(province)}
                  onCheckedChange={() => onLocationToggle(province)}
                  className="border-accent/40 bg-background"
                />
                <span className="text-sm text-foreground/80">{province}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Salary Range Filter */}
      <div className="space-y-2 border-t border-accent/20 pt-4">
        <button
          onClick={() => toggleSection("salary")}
          className="flex items-center justify-between w-full text-sm font-medium text-foreground hover:text-accent transition-colors"
        >
          <span>Salary Range</span>
          <ChevronDown
            size={16}
            className={`transition-transform ${expandedSections.salary ? "rotate-180" : ""}`}
          />
        </button>
        {expandedSections.salary && (
          <div className="space-y-3 mt-2">
            <div className="flex items-center justify-between text-xs text-foreground/70">
              <span>{formatSalary(filters.salaryMin)}</span>
              <span>{formatSalary(filters.salaryMax)}</span>
            </div>
            <Slider
              min={minSalary}
              max={maxSalary}
              step={50000}
              value={[filters.salaryMin, filters.salaryMax]}
              onValueChange={([min, max]) => onSalaryChange(min, max)}
              className="w-full"
            />
          </div>
        )}
      </div>

      {/* Employment Type Filter */}
      <div className="space-y-2 border-t border-accent/20 pt-4">
        <button
          onClick={() => toggleSection("employment")}
          className="flex items-center justify-between w-full text-sm font-medium text-foreground hover:text-accent transition-colors"
        >
          <span>Employment Type</span>
          <ChevronDown
            size={16}
            className={`transition-transform ${expandedSections.employment ? "rotate-180" : ""}`}
          />
        </button>
        {expandedSections.employment && (
          <div className="space-y-2 mt-2">
            {EMPLOYMENT_TYPES.map(type => (
              <label
                key={type}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <Checkbox
                  checked={(filters.employmentType || []).includes(type)}
                  onCheckedChange={() => onEmploymentTypeToggle(type)}
                  className="border-accent/40 bg-background"
                />
                <span className="text-sm text-foreground/80">
                  {type.charAt(0) + type.slice(1).toLowerCase()}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Special Filters */}
      <div className="space-y-2 border-t border-accent/20 pt-4">
        <button
          onClick={() => toggleSection("special")}
          className="flex items-center justify-between w-full text-sm font-medium text-foreground hover:text-accent transition-colors"
        >
          <span>Special Filters</span>
          <ChevronDown
            size={16}
            className={`transition-transform ${expandedSections.special ? "rotate-180" : ""}`}
          />
        </button>
        {expandedSections.special && (
          <div className="space-y-2 mt-2">
            <label className="flex items-center space-x-2 cursor-pointer">
              <Checkbox
                checked={filters.remote || false}
                onCheckedChange={() =>
                  onRemoteToggle(!(filters.remote || false))
                }
                className="border-accent/40 bg-background"
              />
              <span className="text-sm text-foreground/80">
                Remote Jobs Only
              </span>
            </label>
            <label className="flex items-center space-x-2 cursor-pointer">
              <Checkbox
                checked={filters.government || false}
                onCheckedChange={() =>
                  onGovernmentToggle(!(filters.government || false))
                }
                className="border-accent/40 bg-background"
              />
              <span className="text-sm text-foreground/80">
                Government Jobs Only
              </span>
            </label>
          </div>
        )}
      </div>

      {/* Active Filter Count */}
      {hasActiveFilters && (
        <div className="text-xs text-accent/70 text-center py-2 bg-accent/5 rounded">
          {filters.locations.length > 0 &&
            `${filters.locations.length} location(s) • `}
          {(filters.employmentType?.length ?? 0) > 0 &&
            `${filters.employmentType?.length} type(s) • `}
          {filters.remote && "Remote • "}
          {filters.government && "Government"}
        </div>
      )}
    </div>
  );
}
