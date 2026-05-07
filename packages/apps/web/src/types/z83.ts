/**
 * Z83 (2021 Revision) Profile Data Structure
 * 
 * Represents the canonical vault for South African government job applications.
 * This structure maps directly to the Z83 form sections.
 */

// Section B: Identity & Demographics
export interface IdentityDemographics {
  surname: string;
  firstNames: string;
  dateOfBirth: string; // YYYY-MM-DD
  identityNumber: string; // 13 digits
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

// Section C: Contact Details
export interface ContactDetails {
  preferredMethod: 'Email' | 'Post' | 'Telephone' | '';
  contactNumber: string;
  emailAddress: string;
  postalAddress: string;
}

// Section D: Language Proficiency
export interface LanguageProficiency {
  language: string;
  speak: 'Good' | 'Fair' | 'Poor' | '';
  read: 'Good' | 'Fair' | 'Poor' | '';
  write: 'Good' | 'Fair' | 'Poor' | '';
}

// Section E: Qualifications
export interface Qualification {
  id: string;
  institution: string;
  qualification: string;
  yearObtained: string; // YYYY
}

// Section F: Work Experience
export interface WorkExperience {
  id: string;
  employerName: string;
  postHeld: string;
  startDate: string; // MM/YYYY
  endDate: string; // MM/YYYY or "Current"
  reasonForLeaving: string;
}

// Section G: References
export interface Reference {
  id: string;
  name: string;
  relationship: string;
  contactNumber: string;
}

// Section H: Declaration
export interface Declaration {
  accepted: boolean;
  acceptedAt?: string; // ISO timestamp
  ipAddress?: string;
}

// Complete Z83 Profile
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

// Validation result
export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string[]>;
  warnings: Record<string, string[]>;
}
