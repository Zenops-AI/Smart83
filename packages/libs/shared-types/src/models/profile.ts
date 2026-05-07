export interface ProfileModel {
  userId: string;
  personalInfo: {
    firstName: string;
    lastName: string;
    idNumber: string;
    dateOfBirth: string;
    gender: string;
    email: string;
    phone: string;
  };
  address: {
    street: string;
    city: string;
    province: string;
    postalCode: string;
  };
  education: Array<{
    id: string;
    institution: string;
    qualification: string;
    yearCompleted: number;
  }>;
  experience: Array<{
    id: string;
    company: string;
    position: string;
    startDate: string;
    endDate?: string;
    current: boolean;
  }>;
  documents: {
    [key: string]: DocumentModel;
  };
  completionPercentage: number;
}

export interface DocumentModel {
  id: string;
  type: 'id' | 'certificate' | 'cv' | 'other';
  name: string;
  url?: string;
  status: 'uploading' | 'verified' | 'expired' | 'rejected';
  uploadedAt?: string;
  expiryDate?: string;
}
