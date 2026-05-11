export interface IdentityDemographics {
  surname: string;
  firstNames: string;
  dateOfBirth: string;
  identityNumber: string;
  passportNumber?: string;
  race: 'African' | 'Coloured' | 'Indian' | 'White' | '';
  gender: 'Male' | 'Female' | '';
  disabilityStatus: boolean;
  natureOfDisability?: string;
  saCitizenship: boolean;
  nationality?: string;
  workPermit: boolean;
  criminalRecord: boolean;
  dismissalStatus: boolean;
}

export interface ContactDetails {
  preferredMethod: 'Email' | 'Post' | 'Telephone' | '';
  contactNumber: string;
  emailAddress: string;
  postalAddress: string;
}

export interface LanguageProficiency {
  language: string;
  speak: 'Good' | 'Fair' | 'Poor' | '';
  read: 'Good' | 'Fair' | 'Poor' | '';
  write: 'Good' | 'Fair' | 'Poor' | '';
}

export interface Qualification {
  id: string;
  institution: string;
  qualification: string;
  yearObtained: string;
}

export interface WorkExperience {
  id: string;
  employerName: string;
  postHeld: string;
  startDate: string;
  endDate: string;
  reasonForLeaving: string;
}

export interface Reference {
  id: string;
  name: string;
  relationship: string;
  contactNumber: string;
}

export interface Declaration {
  accepted: boolean;
  acceptedAt?: string;
  ipAddress?: string;
}

export interface Z83Profile {
  id: string;
  createdAt: string;
  updatedAt: string;
  identity: IdentityDemographics;
  contact: ContactDetails;
  languages: LanguageProficiency[];
  qualifications: Qualification[];
  workExperience: WorkExperience[];
  references: Reference[];
  declaration: Declaration;
  completionPercentage: number;
}
