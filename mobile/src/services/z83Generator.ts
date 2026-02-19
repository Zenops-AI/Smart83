import type { Profile } from '../types/api';

/**
 * Z83 Document Generator
 * 
 * In MVP, this generates a simple text-based Z83 form.
 * In production (Phase 2), this will be replaced with server-side PDF generation.
 */

export interface Z83Data {
  profile: Profile;
  jobTitle: string;
  jobReference: string;
  department: string;
}

export const generateZ83Text = (data: Z83Data): string => {
  const { profile, jobTitle, jobReference, department } = data;
  const { personalInfo, address, education, experience } = profile;

  return `
═══════════════════════════════════════════════════════════════
                    APPLICATION FOR EMPLOYMENT
                         Z83 FORM (DRAFT)
═══════════════════════════════════════════════════════════════

POSITION APPLIED FOR
────────────────────────────────────────────────────────────────
Job Title:        ${jobTitle}
Reference Number: ${jobReference}
Department:       ${department}

PERSONAL DETAILS
────────────────────────────────────────────────────────────────
Surname:          ${personalInfo.lastName}
First Names:      ${personalInfo.firstName}
ID Number:        ${personalInfo.idNumber}
Email:            ${personalInfo.email}
Phone:            ${personalInfo.phone}

RESIDENTIAL ADDRESS
────────────────────────────────────────────────────────────────
Street:           ${address.street}
City:             ${address.city}
Province:         ${address.province}
Postal Code:      ${address.postalCode}

EDUCATION
────────────────────────────────────────────────────────────────
${education.map((edu, index) => `
${index + 1}. ${edu.qualification} - ${edu.institution}
   Year Completed: ${edu.yearCompleted}
`).join('\n')}

WORK EXPERIENCE
────────────────────────────────────────────────────────────────
${experience.map((exp, index) => `
${index + 1}. ${exp.position} at ${exp.company}
   Duration: ${exp.startDate} - ${exp.endDate || 'Present'}
   ${exp.current ? '(Current Position)' : ''}
`).join('\n')}

DECLARATION
────────────────────────────────────────────────────────────────
I declare that the information furnished in this application is
true and correct. I understand that any false information may
result in my disqualification or dismissal.

Date: ${new Date().toLocaleDateString()}

═══════════════════════════════════════════════════════════════
                    END OF Z83 FORM (DRAFT)
                    
NOTE: This is a draft version for preview purposes.
The final PDF will be generated server-side with official
formatting and will include all required attachments.
═══════════════════════════════════════════════════════════════
  `.trim();
};

/**
 * Request server-side Z83 PDF generation
 * This will be implemented in Phase 2 when backend is ready
 */
export const requestZ83PDF = async (data: Z83Data): Promise<string> => {
  // TODO: Implement in Phase 2 with real backend
  // const response = await apiClient.post('/documents/generate-z83', data);
  // return response.data.pdfUrl;
  
  throw new Error('PDF generation requires backend integration (Phase 2)');
};

/**
 * Validate that profile has all required fields for Z83
 */
export const validateZ83Requirements = (profile: Profile): {
  isValid: boolean;
  missingFields: string[];
} => {
  const missingFields: string[] = [];

  // Personal Info
  if (!profile.personalInfo.firstName) missingFields.push('First Name');
  if (!profile.personalInfo.lastName) missingFields.push('Last Name');
  if (!profile.personalInfo.idNumber) missingFields.push('ID Number');
  if (!profile.personalInfo.email) missingFields.push('Email');
  if (!profile.personalInfo.phone) missingFields.push('Phone');

  // Address
  if (!profile.address.street) missingFields.push('Street Address');
  if (!profile.address.city) missingFields.push('City');
  if (!profile.address.province) missingFields.push('Province');
  if (!profile.address.postalCode) missingFields.push('Postal Code');

  // Documents
  if (!profile.documents['id']) missingFields.push('ID Document');
  if (!profile.documents['cv']) missingFields.push('CV');

  // Education (at least one)
  if (!profile.education || profile.education.length === 0) {
    missingFields.push('Education History');
  }

  return {
    isValid: missingFields.length === 0,
    missingFields,
  };
};
