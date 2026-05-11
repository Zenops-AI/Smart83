/**
 * SavedJobsPage Component
 * Displays all bookmarked/saved jobs
 */

import { useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBookmarksStore } from '@/stores/bookmarksStore';
import { Heart, Briefcase, MapPin, DollarSign } from 'lucide-react';

// Mock job data - in real app, would fetch from API
const MOCK_JOBS: Record<string, any> = {
  'job_001': {
    id: 'job_001',
    title: 'Senior Software Engineer',
    company: 'Tech Corp',
    location: 'Cape Town, South Africa',
    salary: 'R 600,000 - R 750,000 p.a.',
    description: 'We are looking for an experienced software engineer to join our team.',
    requiresZ83: true,
    isGovernment: false,
  },
  'job_002': {
    id: 'job_002',
    title: 'Data Analyst',
    company: 'Analytics Inc',
    location: 'Johannesburg, South Africa',
    salary: 'R 450,000 - R 550,000 p.a.',
    description: 'Help us make data-driven decisions with advanced analytics.',
    requiresZ83: false,
    isGovernment: false,
  },
  'job_003': {
    id: 'job_003',
    title: 'Product Manager',
    company: 'Innovation Labs',
    location: 'Remote',
    salary: 'R 550,000 - R 700,000 p.a.',
    description: 'Lead product strategy and development for our flagship platform.',
    requiresZ83: false,
    isGovernment: false,
  },
  'job_004': {
    id: 'job_004',
    title: 'UX Designer',
    company: 'Design Studio',
    location: 'Durban, South Africa',
    salary: 'R 380,000 - R 480,000 p.a.',
    description: 'Create beautiful and intuitive user experiences.',
    requiresZ83: false,
    isGovernment: false,
  },
  'job_005': {
    id: 'job_005',
    title: 'DevOps Engineer',
    company: 'Cloud Systems',
    location: 'Cape Town, South Africa',
    salary: 'R 500,000 - R 650,000 p.a.',
    description: 'Manage and optimize our cloud infrastructure.',
    requiresZ83: false,
    isGovernment: false,
  },
};

export function SavedJobsPage() {
  const { getBookmarks, removeBookmark } = useBookmarksStore();
  const bookmarks = useMemo(() => getBookmarks(), [getBookmarks]);

  const savedJobs = bookmarks
    .map((bookmark) => MOCK_JOBS[bookmark.jobId])
    .filter(Boolean);

  if (savedJobs.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Saved Jobs</h1>
            <p className="text-slate-600">Jobs you've bookmarked for later</p>
          </div>

          <Card className="p-12 text-center">
            <Heart className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-slate-900 mb-2">No Saved Jobs Yet</h2>
            <p className="text-slate-600 mb-6">
              Start bookmarking jobs to save them for later. Click the heart icon on any job to
              save it.
            </p>
            <Button className="bg-amber-600 hover:bg-amber-700 text-white">
              Browse Jobs
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Saved Jobs</h1>
          <p className="text-slate-600">
            You have <span className="font-semibold">{savedJobs.length}</span> saved job
            {savedJobs.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Jobs List */}
        <div className="space-y-4">
          {savedJobs.map((job) => (
            <Card key={job.id} className="p-6 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-start gap-3 mb-2">
                    <Briefcase className="h-5 w-5 text-amber-600 mt-1 flex-shrink-0" />
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">{job.title}</h2>
                      <p className="text-slate-600">{job.company}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4 text-sm">
                    <div className="flex items-center gap-2 text-slate-600">
                      <MapPin className="h-4 w-4" />
                      {job.location}
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <DollarSign className="h-4 w-4" />
                      {job.salary}
                    </div>
                  </div>

                  <p className="text-slate-600 mt-4 line-clamp-2">{job.description}</p>

                  {/* Tags */}
                  <div className="flex gap-2 mt-4">
                    {job.requiresZ83 && (
                      <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full">
                        Requires Z83
                      </span>
                    )}
                    {job.isGovernment && (
                      <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full">
                        Government
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2">
                  <Button className="bg-amber-600 hover:bg-amber-700 text-white">
                    View Details
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => removeBookmark(job.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Heart className="h-4 w-4 mr-2 fill-current" />
                    Remove
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Stats */}
        <Card className="mt-8 p-6 bg-blue-50 border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-2">📊 Saved Jobs Stats</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-blue-800">
            <div>
              <p className="font-semibold">{savedJobs.length}</p>
              <p>Total Saved</p>
            </div>
            <div>
              <p className="font-semibold">{savedJobs.filter((j) => j.requiresZ83).length}</p>
              <p>Require Z83</p>
            </div>
            <div>
              <p className="font-semibold">{savedJobs.filter((j) => j.isGovernment).length}</p>
              <p>Government</p>
            </div>
            <div>
              <p className="font-semibold">
                R {Math.min(...savedJobs.map((j) => parseInt(j.salary))).toLocaleString()}
              </p>
              <p>Min Salary</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default SavedJobsPage;
