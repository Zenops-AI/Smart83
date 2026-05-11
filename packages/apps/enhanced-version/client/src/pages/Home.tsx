import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { getLoginUrl } from "@/const";
import { Streamdown } from 'streamdown';
import { SwipeDeck } from '@/components/SwipeDeck';
import { toast } from 'sonner';
import type { Job } from '@/lib/jobsApi';
import { useState } from 'react';

/**
 * Smart83 Home Page
 * 
 * Design Philosophy: Civic Minimalism
 * - Primary interface: SwipeDeck for job discovery
 * - Optimistic UI: immediate visual feedback on swipe
 * - Offline-first: local intent capture before API sync
 */

// Mock job data for demonstration
const MOCK_JOBS: any[] = [
  {
    id: '1',
    title: 'Data Analyst',
    employer: 'Department of Labour',
    location: 'Pretoria, South Africa',
    salary: 'R 450,000 - R 550,000 p.a.',
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    description:
      'Join our analytics team to drive data-driven decision making across government services. Experience with SQL, Python, and Tableau required.',
  },
  {
    id: '2',
    title: 'Software Engineer',
    employer: 'National Treasury',
    location: 'Cape Town, South Africa',
    salary: 'R 600,000 - R 750,000 p.a.',
    isGovernment: true,
    requiresZ83: true,
    isVerified: true,
    description:
      'Build scalable systems for financial management. We use React, Node.js, and PostgreSQL. Competitive benefits and growth opportunities.',
  },
  {
    id: '3',
    title: 'Project Manager',
    employer: 'Acme Corp',
    location: 'Johannesburg, South Africa',
    salary: 'R 500,000 - R 650,000 p.a.',
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    description:
      'Lead cross-functional teams in delivering enterprise software solutions. PMP certification preferred. Hybrid work arrangement.',
  },
  {
    id: '4',
    title: 'UX Designer',
    employer: 'Department of Health',
    location: 'Durban, South Africa',
    salary: 'R 380,000 - R 480,000 p.a.',
    isGovernment: true,
    requiresZ83: true,
    isVerified: false,
    description:
      'Design user-centric interfaces for healthcare systems. Figma, user research, and accessibility expertise essential.',
  },
  {
    id: '5',
    title: 'DevOps Engineer',
    employer: 'Tech Innovations Ltd',
    location: 'Remote',
    salary: 'R 550,000 - R 700,000 p.a.',
    isGovernment: false,
    requiresZ83: false,
    isVerified: true,
    description:
      'Manage cloud infrastructure and CI/CD pipelines. AWS, Docker, Kubernetes experience required. Fully remote position.',
  },
];

export default function Home() {
  // The userAuth hooks provides authentication state
  // To implement login/logout functionality, simply call logout() or redirect to getLoginUrl()
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [jobs, setJobs] = useState<Job[]>(MOCK_JOBS);
  const [applicationCount, setApplicationCount] = useState(0);
  const [dismissCount, setDismissCount] = useState(0);

  const handleApply = (job: Job) => {
    // Optimistic UI update: immediately reflect the action
    setApplicationCount((prev) => prev + 1);

    // In a real app, this would queue the intent locally (Outbox Pattern)
    // and sync with the backend when connectivity is available
    toast.success(`Applied to ${job.title} at ${job.employer}`, {
      description: 'Your application has been queued for submission.',
    });

    console.log('APPLY intent:', {
      jobId: job.id,
      timestamp: new Date().toISOString(),
      action: 'APPLY',
    });
  };

  const handleDismiss = (job: Job) => {
    // Optimistic UI update
    setDismissCount((prev) => prev + 1);

    // Queue DISMISS intent locally
    toast.info(`Dismissed ${job.title}`, {
      description: 'You won\'t see this job again.',
    });

    console.log('DISMISS intent:', {
      jobId: job.id,
      timestamp: new Date().toISOString(),
      action: 'DISMISS',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="text-center max-w-md">
          <h1 className="text-4xl font-serif font-bold text-foreground mb-4">
            Smart83
          </h1>
          <p className="text-muted-foreground mb-8">
            Discover opportunities. Apply with confidence.
          </p>
          <Button 
            onClick={() => window.location.href = getLoginUrl()}
            size="lg"
            className="w-full"
          >
            Sign In to Get Started
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-serif font-bold text-foreground">
              Smart83
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Welcome, {user?.name || 'Candidate'}
            </p>
          </div>
          <Button variant="outline" onClick={logout}>
            Sign Out
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {jobs.length > 0 ? (
          <SwipeDeck jobs={jobs} onApply={handleApply} onDismiss={handleDismiss} />
        ) : (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h2 className="text-2xl font-serif font-bold text-foreground mb-2">
                All caught up!
              </h2>
              <p className="text-muted-foreground">
                You've reviewed all available positions.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer Stats */}
      <footer className="border-t border-border bg-card">
        <div className="container py-4">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Applied: {applicationCount}</span>
            <span>Dismissed: {dismissCount}</span>
            <span>Remaining: {jobs.length}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
