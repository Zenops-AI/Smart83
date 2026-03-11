import { useEffect, useState } from 'react';
import { SwipeDeck } from '@/components/SwipeDeck';
import { JobDetailsModal } from '@/components/JobDetailsModal';
import { CollapsibleSidebar } from '@/components/CollapsibleSidebar';
import { useOutbox } from '@/hooks/useOutbox';
import { useJobFilters } from '@/hooks/useJobFilters';
import { fetchJobs, type Job } from '@/lib/jobsApi';
import { toast } from 'sonner';
import type { Z83Profile } from '@/types/z83';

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
 * Job Discovery Page - Swipe through jobs with smart83-frontend design
 */
export default function JobDiscovery() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoadingJobs, setIsLoadingJobs] = useState(true);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  const { filters } = useJobFilters();
  const { addEntry, getPendingCount, syncStatus } = useOutbox();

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
