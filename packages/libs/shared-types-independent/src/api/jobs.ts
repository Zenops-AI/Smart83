import { JobModel } from '../models/job';

export interface JobFeedResponse {
  jobs: JobModel[];
  hasMore: boolean;
}
