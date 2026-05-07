import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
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
import { trpc } from '@/lib/trpc';
import type { Job } from '@/lib/jobsApi';
import { toast } from 'sonner';
import type { Z83Profile } from '@/types/z83';
import SecurityPrivacy from '@/pages/SecurityPrivacy';
import Settings from '@/pages/Settings';
import SupportHelp from '@/pages/SupportHelp';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import PasswordResetPage from '@/pages/PasswordResetPage';
import ProfilePage from '@/pages/ProfilePage';
import SavedJobsPage from '@/pages/SavedJobsPage';
import { useAuthStore } from '@/stores/authStore';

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
 * Smart83 Main App Component
 * 
 * Design Philosophy: Civic Minimalism
 * - Left sidebar navigation
 * - Editable Z83 profile vault
 * - Card hover effects with shadows
 * - Offline-first with Outbox Pattern
 * - Real-time job data from scraper API
 * - URL-based routing with wouter
 */
function Router() {
  const [location, setLocation] = useLocation();
  const { isAuthenticated } = useAuthStore();

  // Redirect to login if not authenticated (except for auth pages)
  const authPages = ['/login', '/signup', '/password-reset'];
  if (!isAuthenticated && !authPages.includes(location)) {
    return <LoginPage />;
  }

  // Auth pages
  if (location === '/login') {
    return <LoginPage />;
  }
  if (location === '/signup') {
    return <SignupPage />;
  }
  if (location === '/password-reset') {
    return <PasswordResetPage />;
  }

  // Main app state (shared across authenticated pages)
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

  // Fetch jobs from API using tRPC
  const { data: fetchedJobs, isLoading: isLoadingJobsFromTrpc } = trpc.jobs.list.useQuery({
    location: filters.locations && filters.locations.length > 0 
      ? filters.locations[0] 
      : undefined,
  });

  useEffect(() => {
    if (fetchedJobs) {
      // If API returns empty array, use mock data for now
      if (fetchedJobs.length === 0) {
        setJobs(MOCK_JOBS);
      } else {
        // Map database Job to frontend Job type if necessary
        setJobs(fetchedJobs as any);
      }
    }
  }, [fetchedJobs]);

  useEffect(() => {
    setIsLoadingJobs(isLoadingJobsFromTrpc);
  }, [isLoadingJobsFromTrpc]);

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

  // Map location to current page for sidebar
  const getCurrentPage = () => {
    if (location === '/' || location === '/discovery') return 'discovery';
    if (location === '/profile') return 'profile';
    if (location === '/applications') return 'applications';
    if (location === '/security') return 'security';
    if (location === '/settings') return 'settings';
    if (location === '/support') return 'support';
    if (location === '/saved-jobs') return 'saved-jobs';
    if (location === '/user-profile') return 'user-profile';
    return 'discovery';
  };

  const currentPage = getCurrentPage();

  // Render discovery page
  if (location === '/' || location === '/discovery') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            const routes: Record<string, string> = {
              discovery: '/',
              profile: '/profile',
              applications: '/applications',
              security: '/security',
              settings: '/settings',
              support: '/support',
              'saved-jobs': '/saved-jobs',
              'user-profile': '/user-profile',
            };
            setLocation(routes[page] || '/');
          }}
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
  if (location === '/profile') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            const routes: Record<string, string> = {
              discovery: '/',
              profile: '/profile',
              applications: '/applications',
              security: '/security',
              settings: '/settings',
              support: '/support',
              'saved-jobs': '/saved-jobs',
              'user-profile': '/user-profile',
            };
            setLocation(routes[page] || '/');
          }}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-serif font-bold text-foreground mb-6">
              My Profile & Documents
            </h1>

            <div className="mb-8">
              <Z83ProfileEditor 
                profile={profile}
                onUpdate={setProfile}
              />
            </div>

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
  if (location === '/applications') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            const routes: Record<string, string> = {
              discovery: '/',
              profile: '/profile',
              applications: '/applications',
              security: '/security',
              settings: '/settings',
              support: '/support',
              'saved-jobs': '/saved-jobs',
              'user-profile': '/user-profile',
            };
            setLocation(routes[page] || '/');
          }}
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
  if (location === '/security') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            const routes: Record<string, string> = {
              discovery: '/',
              profile: '/profile',
              applications: '/applications',
              security: '/security',
              settings: '/settings',
              support: '/support',
              'saved-jobs': '/saved-jobs',
              'user-profile': '/user-profile',
            };
            setLocation(routes[page] || '/');
          }}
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
  if (location === '/settings') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            const routes: Record<string, string> = {
              discovery: '/',
              profile: '/profile',
              applications: '/applications',
              security: '/security',
              settings: '/settings',
              support: '/support',
              'saved-jobs': '/saved-jobs',
              'user-profile': '/user-profile',
            };
            setLocation(routes[page] || '/');
          }}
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
  if (location === '/support') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            const routes: Record<string, string> = {
              discovery: '/',
              profile: '/profile',
              applications: '/applications',
              security: '/security',
              settings: '/settings',
              support: '/support',
              'saved-jobs': '/saved-jobs',
              'user-profile': '/user-profile',
            };
            setLocation(routes[page] || '/');
          }}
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

  // Render user profile page
  if (location === '/user-profile') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            const routes: Record<string, string> = {
              discovery: '/',
              profile: '/profile',
              applications: '/applications',
              security: '/security',
              settings: '/settings',
              support: '/support',
              'saved-jobs': '/saved-jobs',
              'user-profile': '/user-profile',
            };
            setLocation(routes[page] || '/');
          }}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <ProfilePage />
        </div>
      </div>
    );
  }

  // Render saved jobs page
  if (location === '/saved-jobs') {
    return (
      <div className="flex h-screen bg-background">
        <CollapsibleSidebar
          currentPage={currentPage}
          onNavigate={(page) => {
            const routes: Record<string, string> = {
              discovery: '/',
              profile: '/profile',
              applications: '/applications',
              security: '/security',
              settings: '/settings',
              support: '/support',
              'saved-jobs': '/saved-jobs',
              'user-profile': '/user-profile',
            };
            setLocation(routes[page] || '/');
          }}
          profile={profile}
          pendingSyncCount={getPendingCount()}
          syncStatus={syncStatus}
        />

        <div className="flex-1 overflow-auto">
          <SavedJobsPage />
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
