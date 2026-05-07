export interface JobMatch {
  jobId: number;
  title: string;
  company: string;
  matchScore: number;
  reasoning: string;
  suggestedNextSteps: string[];
}

export interface ApplicationInsights {
  totalApplications: number;
  successRate: number;
  preferredIndustries: string[];
  insights: string[];
}
