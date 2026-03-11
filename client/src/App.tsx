import { useEffect, useState } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import { CollapsibleSidebar } from '@/components/CollapsibleSidebar';
import { SwipeDeck } from '@/components/SwipeDeck';
import { JobDetailsModal } from '@/components/JobDetailsModal';
import { DocumentVault, type Document } from '@/components/DocumentVault';
import { ApplicationTracker, type Application } from '@/components/ApplicationTracker';
import { Z83ProfileEditor } from '@/components/Z83ProfileEditor';
import { useOutbox } from '@/hooks/useOutbox';
import { useJobFilters } from '@/hooks/useJobFilters';
import { useLiveJobs } from '@/hooks/useLiveJobs';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import type { Z83Profile } from '@/types/z83';
import type { Job } from '@/lib/jobsApi';
import SecurityPrivacy from '@/pages/SecurityPrivacy';
import Settings from '@/pages/Settings';
import SupportHelp from '@/pages/SupportHelp';

type Page = 'discovery' | 'profile' | 'applications' | 'security' | 'settings' | 'support';

/**
 * Smart83 Enhanced - Blended App Component
 * 
 * Combines smart83-frontend's Civic Minimalism design with advanced features:
 * - Offline-first with Outbox Pattern
 * - Real-time job data from JSearch API via tRPC
 * - Z83 profile vault with biometric security
 * - AI-powered job matching and career suggestions
 * - Multi-language support (i18n)
 * - Real-time employer messaging
 * - Advanced analytics dashboard
 */
function Router() {
  const [currentPage, setCurrentPage] = useState<Page>('discovery');
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { filters } = useJobFilters();
  const { addEntry, getPendingCount, syncStatus } = useOutbox();
  
  // Use live jobs hook to fetch from JSearch API
  const {
    jobs,
    isLoading: isLoadingJobs,
    error: jobsError,
    refetch: refetchJobs,
  } = useLiveJobs({
    location: filters.locations?.[0],
    salaryMin: filters.salaryMin,
    salaryMax: filters.salaryMax,
    employmentType: filters.employmentType?.[0] as any,
    remote: filters.remote,
    government: filters.government,
    searchQuery: filters.searchQuery,
  });
  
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

  const [applications, setApplications] = useState<Application[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);

  // Handle job apply
  const handleApplyJob = async (job: Job) => {
    await addEntry('APPLY', job.id, { jobTitle: job.title });
    toast.success(`Applied to ${job.title}`);
  };

  // Handle job dismiss
  const handleDismissJob = async (job: Job) => {
    await addEntry('DISMISS', job.id, { jobTitle: job.title });
    toast.info(`Dismissed ${job.title}`);
  };

  // Handle job detail view
  const handleViewJobDetails = (job: Job) => {
    setSelectedJob(job);
    setIsModalOpen(true);
  };

  // Handle page navigation
  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
  };

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case 'discovery':
        return (
          <div className="flex h-screen bg-background">
            <CollapsibleSidebar
              currentPage="discovery"
              onNavigate={handleNavigate}
              profile={profile}
              pendingSyncCount={getPendingCount()}
              syncStatus={syncStatus}
            />

            <div className="flex-1 flex flex-col overflow-hidden">
              {isLoadingJobs ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading jobs...</p>
                  </div>
                </div>
              ) : jobsError ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-red-500 mb-4">{jobsError}</p>
                    <button
                      onClick={() => refetchJobs()}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
                    >
                      Retry
                    </button>
                  </div>
                </div>
              ) : jobs.length === 0 ? (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <p className="text-muted-foreground mb-4">No jobs found</p>
                    <button
                      onClick={() => refetchJobs()}
                      className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
                    >
                      Try Again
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

            {selectedJob && (
              <JobDetailsModal
                job={selectedJob}
                isOpen={isModalOpen}
                onClose={() => {
                  setIsModalOpen(false);
                  setSelectedJob(null);
                }}
                onApply={() => {
                  handleApplyJob(selectedJob);
                  setIsModalOpen(false);
                }}
              />
            )}
          </div>
        );

      case 'profile':
        return (
          <div className="flex h-screen bg-background">
            <CollapsibleSidebar
              currentPage="profile"
              onNavigate={handleNavigate}
              profile={profile}
              pendingSyncCount={getPendingCount()}
              syncStatus={syncStatus}
            />
            <div className="flex-1 overflow-auto">
              <Z83ProfileEditor profile={profile} onUpdate={setProfile} />
            </div>
          </div>
        );

      case 'applications':
        return (
          <div className="flex h-screen bg-background">
            <CollapsibleSidebar
              currentPage="applications"
              onNavigate={handleNavigate}
              profile={profile}
              pendingSyncCount={getPendingCount()}
              syncStatus={syncStatus}
            />
            <div className="flex-1 overflow-auto">
              <ApplicationTracker applications={applications} />
            </div>
          </div>
        );

      case 'security':
        return (
          <div className="flex h-screen bg-background">
            <CollapsibleSidebar
              currentPage="security"
              onNavigate={handleNavigate}
              profile={profile}
              pendingSyncCount={getPendingCount()}
              syncStatus={syncStatus}
            />
            <div className="flex-1 overflow-auto">
              <SecurityPrivacy />
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="flex h-screen bg-background">
            <CollapsibleSidebar
              currentPage="settings"
              onNavigate={handleNavigate}
              profile={profile}
              pendingSyncCount={getPendingCount()}
              syncStatus={syncStatus}
            />
            <div className="flex-1 overflow-auto">
              <Settings />
            </div>
          </div>
        );

      case 'support':
        return (
          <div className="flex h-screen bg-background">
            <CollapsibleSidebar
              currentPage="support"
              onNavigate={handleNavigate}
              profile={profile}
              pendingSyncCount={getPendingCount()}
              syncStatus={syncStatus}
            />
            <div className="flex-1 overflow-auto">
              <SupportHelp />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return renderPage();
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
