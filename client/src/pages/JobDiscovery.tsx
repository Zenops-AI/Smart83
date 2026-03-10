import { useState, useEffect } from 'react';
import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { SwipeDeck, type Job } from '@/components/SwipeDeck';
import { JobDetailsSheet } from '@/components/JobDetailsSheet';
import { Button } from '@/components/ui/button';
import { AlertCircle, RefreshCw, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Job Discovery Page - Main interface for browsing and applying to jobs
 */
export default function JobDiscovery() {
  const { user, isAuthenticated } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [offset, setOffset] = useState(0);

  // Fetch jobs from backend
  const { data: jobsData, isLoading, error, refetch } = trpc.jobs.list.useQuery({
    limit: 20,
    offset,
  });

  // Apply to job mutation
  const applyMutation = trpc.applications.create.useMutation({
    onSuccess: () => {
      toast.success('Application submitted successfully!');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to submit application');
    },
  });

  // Load initial jobs
  useEffect(() => {
    if (jobsData) {
      setJobs(jobsData);
    }
  }, [jobsData]);

  // Redirect if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="text-center">
          <AlertCircle size={48} className="text-red-500 mx-auto mb-4" />
          <p className="text-gray-700 font-medium">Please log in to discover jobs</p>
        </div>
      </div>
    );
  }

  const handleApply = async (jobId: number) => {
    try {
      await applyMutation.mutateAsync({ jobId });
    } catch (err) {
      console.error('Failed to apply:', err);
    }
  };

  const handleDismiss = (jobId: number) => {
    // Track dismissal event
    console.log('Dismissed job:', jobId);
  };

  const handleViewDetails = (job: Job) => {
    setSelectedJob(job);
    setShowDetails(true);
  };

  const handleLoadMore = () => {
    setOffset(prev => prev + 20);
  };

  const handleRefresh = () => {
    setOffset(0);
    refetch();
  };

  const handleReset = () => {
    setJobs([]);
    setOffset(0);
    refetch();
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Discover Jobs
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Swipe right to apply, left to pass
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                className="gap-2"
              >
                <RefreshCw size={16} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="gap-2"
              >
                <RotateCcw size={16} />
                <span className="hidden sm:inline">Reset</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden px-4 sm:px-6 py-6">
        <div className="max-w-2xl mx-auto h-full">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-red-700 text-sm font-medium">
                Failed to load jobs. Please try again.
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={() => refetch()}
                className="mt-2"
              >
                Retry
              </Button>
            </div>
          )}

          {/* Swipe Deck */}
          <div className="h-full bg-white rounded-2xl shadow-xl overflow-hidden">
            <SwipeDeck
              jobs={jobs}
              isLoading={isLoading}
              onApply={handleApply}
              onDismiss={handleDismiss}
              onViewDetails={handleViewDetails}
              onEmpty={() => {
                if (jobs.length > 0 && offset === 0) {
                  // Only show if we've gone through all jobs
                  handleLoadMore();
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Footer with Load More */}
      {jobs.length > 0 && (
        <div className="bg-white border-t border-gray-200 px-4 sm:px-6 py-4">
          <div className="max-w-2xl mx-auto flex justify-center">
            <Button
              onClick={handleLoadMore}
              disabled={isLoading}
              className="gap-2"
            >
              {isLoading ? (
                <>
                  <RefreshCw size={16} className="animate-spin" />
                  Loading...
                </>
              ) : (
                'Load More Jobs'
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Job Details Sheet */}
      {selectedJob && (
        <JobDetailsSheet
          job={selectedJob}
          isOpen={showDetails}
          onClose={() => setShowDetails(false)}
          onApply={() => {
            handleApply(selectedJob.id);
            setShowDetails(false);
          }}
        />
      )}
    </div>
  );
}
