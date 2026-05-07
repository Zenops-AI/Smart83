export interface JobModel {
  id: string;
  title: string;
  company: string;
  salary: {
    min: number;
    max: number;
    currency: string;
  };
  location: {
    city: string;
    province: string;
  };
  complianceBadges: string[];
  description: string;
  requirements: string[];
  closingDate: string;
  requiresZ83: boolean;
  postedAt: string;
};
