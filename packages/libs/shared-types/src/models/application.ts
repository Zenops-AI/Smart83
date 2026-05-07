export interface ApplicationModel {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  status: 'submitted' | 'viewed' | 'shortlisted' | 'rejected' | 'interview';
  submittedAt: string;
  updatedAt: string;
};
