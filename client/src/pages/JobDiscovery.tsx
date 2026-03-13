import { useEffect, useState } from 'react';
import { SwipeDeck } from '@/components/SwipeDeck';
import { JobDetailsModal } from '@/components/JobDetailsModal';
import { JobFilterPanel } from '@/components/JobFilterPanel';
import { CollapsibleSidebar } from '@/components/CollapsibleSidebar';
import { useOutbox } from '@/hooks/useOutbox';
import { useJobFilters } from '@/hooks/useJobFilters';
import { useLiveJobs } from '@/hooks/useLiveJobs';
import { toast } from 'sonner';
import type { Z83Profile } from '@/types/z83';

/**
 * Job Discovery Page - Swipe through live South African jobs from JSearch API
 */
export default function JobDiscovery() {
  const [selectedJob, setSelectedJob] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [profile, setProfile] = useState<Z83Profile>({
    id: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    identity: { surname: '', firstNames: '', dateOfBirth: '', identityNumber: '', race: '', gender: '', disabilityStatus: false, saCitizenship: true, workPermit: false, criminalRecord: false, dismissalStatus: false },
    contact: { preferredMethod: '', contactNumber: '', emailAddress: '', postalAddress: '' },
    languages: [],
    qualifications: [],
    workExperience: [],
    references: [],
    declaration: { accepted: false },
    completionPercentage: 0,
  });

  const {
    filters,
    hasActiveFilters,
    minSalary,
    maxSalary,
    toggleLocation,
    setSalaryRange,
    toggleEmploymentType,
    setRemote,
    setGovernment,
    setSearchQuery,
    resetFilters,
  } = useJobFilters();
  const { addEntry, getPendingCount, syncStatus } = useOutbox();

  // Use live jobs hook with current filters
  const {
    jobs,
    isLoading,
    error,
    refetch,
  } = useLiveJobs({
    location: filters.locations?.[0],
    salaryMin: filters.salaryMin,
    salaryMax: filters.salaryMax,
    employmentType: filters.employmentType?.[0] as any,
    remote: filters.remote,
    government: filters.government,
    searchQuery: filters.searchQuery,
  });

  // Handle job apply
  const handleApplyJob = async (job: any) => {
    await addEntry('APPLY', job.id, { jobTitle: job.title });
    toast.success(`Applied to ${job.title}`);
  };

  // Handle job dismiss
  const handleDismissJob = async (job: any) => {
    await addEntry('DISMISS', job.id, { jobTitle: job.title });
    toast.info(`Dismissed ${job.title}`);
  };

  // Handle job detail view
  const handleViewJobDetails = (job: any) => {
    setSelectedJob(job);
    setIsModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-background">
      <CollapsibleSidebar
        currentPage="discovery"
        onNavigate={() => {}}
        profile={profile}
        pendingSyncCount={getPendingCount()}
        syncStatus={syncStatus}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Filter Panel Toggle */}
        <div className="flex items-center justify-between p-4 border-b border-accent/20 bg-card">
          <h2 className="text-lg font-semibold text-foreground">Discover Jobs</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-3 py-1 text-sm bg-accent/10 text-accent hover:bg-accent/20 rounded transition-colors"
          >
            {showFilters ? 'Hide' : 'Show'} Filters
          </button>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Filter Panel */}
          {showFilters && (
            <div className="w-80 border-r border-accent/20 bg-background overflow-y-auto p-4">
              <JobFilterPanel
                filters={filters}
                hasActiveFilters={hasActiveFilters}
                minSalary={minSalary}
                maxSalary={maxSalary}
                onLocationToggle={toggleLocation}
                onSalaryChange={setSalaryRange}
                onEmploymentTypeToggle={toggleEmploymentType}
                onRemoteToggle={setRemote}
                onGovernmentToggle={setGovernment}
                onSearchChange={setSearchQuery}
                onReset={resetFilters}
              />
            </div>
          )}

          {/* Jobs Display Area */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {isLoading ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                  <p className="text-muted-foreground">Loading South African jobs...</p>
                </div>
              </div>
            ) : error ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <p className="text-destructive font-semibold">Error loading jobs</p>
                  <p className="text-muted-foreground text-sm">{error}</p>
                  <button
                    onClick={refetch}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            ) : jobs.length === 0 ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center space-y-4">
                  <p className="text-muted-foreground">No jobs found matching your filters</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
                  >
                    Reset Filters
                  </button>
                </div>
              </div>
            ) : (
              <SwipeDeck
                jobs={jobs}
                onApply={handleApplyJob}
                onDismiss={handleDismissJob}
                onViewDetails={handleViewJobDetails}
              />
            )}
          </div>
        </div>
      </div>

      {/* Job Details Modal */}
      <JobDetailsModal
        job={selectedJob}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApply={handleApplyJob}
        onDismiss={handleDismissJob}
      />
    </div>
  );
}
