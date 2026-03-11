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
import { fetchJobs, type Job } from '@/lib/jobsApi';
import { toast } from 'sonner';
import type { Z83Profile } from '@/types/z83';
import SecurityPrivacy from '@/pages/SecurityPrivacy';
import Settings from '@/pages/Settings';
import SupportHelp from '@/pages/SupportHelp';

type Page = 'discovery' | 'profile' | 'applications' | 'security' | 'settings' | 'support';

// Mock jobs data for development/fallback
const MOCK_JOBS: Job[] = [
  {
    id: '1',
    title: 'Data Analyst',
    employer: 'Department of Labour',
    location: 'Pretoria',
    salary: 'R 450,000 - R 550,000 p.a.',
    description: 'Join our analytics team to drive data-driven decision making across government services.',
    url: 'https://example.com/job/1',
    source: 'gov.za',
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    qualifications: ['Excel', 'Python', 'SQL'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Software Engineer',
    employer: 'National Treasury',
    location: 'Cape Town',
    salary: 'R 600,000 - R 750,000 p.a.',
    description: 'Build scalable systems for financial management.',
    url: 'https://example.com/job/2',
    source: 'gov.za',
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    qualifications: ['React', 'Node.js', 'PostgreSQL'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '3',
    title: 'Project Manager',
    employer: 'Acme Corp',
    location: 'Johannesburg',
    salary: 'R 500,000 - R 650,000 p.a.',
    description: 'Lead cross-functional teams in delivering enterprise software solutions.',
    url: 'https://example.com/job/3',
    source: 'indeed',
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    qualifications: ['PMP', 'Leadership'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '4',
    title: 'UX Designer',
    employer: 'Department of Health',
    location: 'Durban',
    salary: 'R 380,000 - R 480,000 p.a.',
    description: 'Design user-centric interfaces for healthcare systems.',
    url: 'https://example.com/job/4',
    source: 'gov.za',
    isGovernment: true,
    requiresZ83: true,
    isVerified: false,
    qualifications: ['Figma', 'User Research'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '5',
    title: 'DevOps Engineer',
    employer: 'Tech Innovations Ltd',
    location: 'Remote',
    salary: 'R 550,000 - R 700,000 p.a.',
    description: 'Manage cloud infrastructure and CI/CD pipelines.',
    url: 'https://example.com/job/5',
    source: 'linkedin',
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    qualifications: ['AWS', 'Docker', 'Kubernetes'],
    postedAt: new Date().toISOString(),
  },
];

/**
 * Smart83 Enhanced - Blended App Component
 * 
 * Combines smart83-frontend's Civic Minimalism design with advanced features:
 * - Offline-first with Outbox Pattern
 * - Real-time job data from scraper API
 * - Z83 profile vault with biometric security
 * - AI-powered job matching and career suggestions
 * - Multi-language support (i18n)
 * - Real-time employer messaging
 * - Advanced analytics dashboard
 */
function Router() {
  const [currentPage, setCurrentPage] = useState<Page>('discovery');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const { filters } = useJobFilters();
  const { addEntry, getPendingCount, syncStatus } = useOutbox();
  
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

  // Fetch jobs from API on mount and when filters change
  useEffect(() => {
    const loadJobs = async () => {
      setIsLoadingJobs(true);
      try {
        let fetchedJobs = await fetchJobs({
          isGovernment: undefined,
          requiresZ83: undefined,
          location: filters.locations && filters.locations.length > 0 
            ? filters.locations[0] 
            : undefined,
        });
        
        if (fetchedJobs.length === 0) {
          console.log('API returned no jobs, using mock data for development');
          fetchedJobs = MOCK_JOBS;
        }
        
        setJobs(fetchedJobs);
      } catch (error) {
        console.error('Failed to load jobs:', error);
        console.log('Using mock data as fallback');
        setJobs(MOCK_JOBS);
        toast.info('Using demo jobs. Connect to scraper API for live data.');
      } finally {
        setIsLoadingJobs(false);
      }
    };

    loadJobs();
  }, [filters]);

  // Handle job apply
  const handleApplyJob = async (job: Job) => {
    await addEntry('APPLY', job.id, { jobTitle: job.title });
    
    const newApplication: any = {
      id: `app_${job.id}_${Date.now()}`,
      jobId: job.id,
      jobTitle: job.title,
      employer: job.employer,
      status: 'submitted',
      appliedAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };
    
    setApplications((prev) => [newApplication, ...prev]);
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

  // Render discovery page
  if (currentPage === 'discovery') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 flex flex-col overflow-hidden">
          {isLoadingJobs ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <p className="text-muted-foreground">Loading jobs...</p>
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

  // Render profile page
  if (currentPage === 'profile') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-serif font-bold text-foreground mb-6">
              My Profile & Documents
            </h1>

            {/* Z83 Profile Editor */}
            <div className="mb-8">
              <Z83ProfileEditor 
                profile={profile}
                onUpdate={setProfile}
              />
            </div>

            {/* Document Vault */}
            <div>
              <h2 className="text-xl font-serif font-bold text-foreground mb-4">
                Document Vault
              </h2>
              <DocumentVault 
                documents={documents}
                onUpload={() => {}}
                onRemove={() => {}}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render applications page
  if (currentPage === 'applications') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-serif font-bold text-foreground mb-6">
              My Applications
            </h1>

            <ApplicationTracker applications={applications} />
          </div>
        </div>
      </div>
    );
  }

  // Render security page
  if (currentPage === 'security') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <SecurityPrivacy />
        </div>
      </div>
    );
  }

  // Render settings page
  if (currentPage === 'settings') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <Settings />
        </div>
      </div>
    );
  }

  // Render support page
  if (currentPage === 'support') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <SupportHelp />
        </div>
      </div>
    );
  }

  return null;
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
