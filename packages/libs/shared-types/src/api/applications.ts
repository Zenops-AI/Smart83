import { ApplicationStatus } from '../enums/applicationStatus';

export interface Application { id: string; jobId: string; userId: string; status: ApplicationStatus; appliedAt: Date; };
