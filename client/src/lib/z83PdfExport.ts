/**
 * Smart83 Z83 PDF Export Utility
 *
 * Generates an immutable PDF snapshot of the Z83 profile
 * for government job applications.
 */

import type { Z83Profile } from "@/types/z83";

/**
 * Generate Z83 PDF export as JSON snapshot
 * (In production, use jsPDF or similar library to generate actual PDF)
 */
export function generateZ83Snapshot(profile: Z83Profile): Z83Snapshot {
  return {
    id: `snapshot-${Date.now()}`,
    generatedAt: new Date().toISOString(),
    profile: JSON.parse(JSON.stringify(profile)), // Deep clone
    checksum: generateChecksum(profile),
    ipAddress: getClientIP(),
    userAgent: navigator.userAgent,
  };
}

/**
 * Z83 Snapshot for audit trail
 */
export interface Z83Snapshot {
  id: string;
  generatedAt: string;
  profile: Z83Profile;
  checksum: string;
  ipAddress?: string;
  userAgent: string;
}

/**
 * Generate checksum for profile integrity verification
 */
function generateChecksum(profile: Z83Profile): string {
  const profileStr = JSON.stringify(profile);
  let hash = 0;
  for (let i = 0; i < profileStr.length; i++) {
    const char = profileStr.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16);
}

/**
 * Get client IP address (returns placeholder in browser)
 */
function getClientIP(): string {
  // In a real application, this would be fetched from the backend
  return "CLIENT_IP_PLACEHOLDER";
}

/**
 * Export Z83 profile as JSON file
 */
export function exportZ83AsJSON(profile: Z83Profile): void {
  const snapshot = generateZ83Snapshot(profile);
  const dataStr = JSON.stringify(snapshot, null, 2);
  const dataBlob = new Blob([dataStr], { type: "application/json" });
  downloadFile(dataBlob, `Z83_Profile_${formatDate(new Date())}.json`);
}

/**
 * Export Z83 profile as CSV (for spreadsheet import)
 */
export function exportZ83AsCSV(profile: Z83Profile): void {
  const rows: string[] = [];

  // Header
  rows.push("Z83 Profile Export");
  rows.push(`Generated: ${new Date().toISOString()}`);
  rows.push("");

  // Identity Section
  rows.push("SECTION B: IDENTITY & DEMOGRAPHICS");
  rows.push(`Surname,${profile.identity.surname}`);
  rows.push(`First Names,${profile.identity.firstNames}`);
  rows.push(`Date of Birth,${profile.identity.dateOfBirth}`);
  rows.push(`Gender,${profile.identity.gender}`);
  rows.push(`Race,${profile.identity.race}`);
  rows.push(`SA Citizenship,${profile.identity.saCitizenship ? "Yes" : "No"}`);
  rows.push("");

  // Contact Section
  rows.push("SECTION C: CONTACT DETAILS");
  rows.push(`Preferred Method,${profile.contact.preferredMethod}`);
  rows.push(`Email,${profile.contact.emailAddress}`);
  rows.push(`Phone,${profile.contact.contactNumber}`);
  rows.push("");

  // Languages
  rows.push("SECTION D: LANGUAGE PROFICIENCY");
  rows.push("Language,Speak,Read,Write");
  profile.languages.forEach(lang => {
    rows.push(`${lang.language},${lang.speak},${lang.read},${lang.write}`);
  });
  rows.push("");

  // Qualifications
  rows.push("SECTION E: QUALIFICATIONS");
  rows.push("Institution,Qualification,Year");
  profile.qualifications.forEach(qual => {
    rows.push(`${qual.institution},${qual.qualification},${qual.yearObtained}`);
  });
  rows.push("");

  // Work Experience
  rows.push("SECTION F: WORK EXPERIENCE");
  rows.push("Employer,Position,Start Date,End Date,Reason for Leaving");
  profile.workExperience.forEach(exp => {
    rows.push(
      `${exp.employerName},${exp.postHeld},${exp.startDate},${exp.endDate},${exp.reasonForLeaving}`
    );
  });
  rows.push("");

  // References
  rows.push("SECTION G: REFERENCES");
  rows.push("Name,Relationship,Contact Number");
  profile.references.forEach(ref => {
    rows.push(`${ref.name},${ref.relationship},${ref.contactNumber}`);
  });

  const csvContent = rows.join("\n");
  const dataBlob = new Blob([csvContent], { type: "text/csv" });
  downloadFile(dataBlob, `Z83_Profile_${formatDate(new Date())}.csv`);
}

/**
 * Generate Z83 text summary for email or printing
 */
export function generateZ83TextSummary(profile: Z83Profile): string {
  const lines: string[] = [];

  lines.push("═══════════════════════════════════════════════════════");
  lines.push("Z83 APPLICATION FORM - PROFILE SUMMARY");
  lines.push("═══════════════════════════════════════════════════════");
  lines.push("");

  lines.push("SECTION B: IDENTITY & DEMOGRAPHICS");
  lines.push("───────────────────────────────────────────────────────");
  lines.push(`Surname: ${profile.identity.surname}`);
  lines.push(`First Names: ${profile.identity.firstNames}`);
  lines.push(`Date of Birth: ${profile.identity.dateOfBirth}`);
  lines.push(`Gender: ${profile.identity.gender}`);
  lines.push(`Race: ${profile.identity.race}`);
  lines.push(
    `SA Citizenship: ${profile.identity.saCitizenship ? "Yes" : "No"}`
  );
  lines.push("");

  lines.push("SECTION C: CONTACT DETAILS");
  lines.push("───────────────────────────────────────────────────────");
  lines.push(`Preferred Contact Method: ${profile.contact.preferredMethod}`);
  lines.push(`Email: ${profile.contact.emailAddress}`);
  lines.push(`Phone: ${profile.contact.contactNumber}`);
  lines.push("");

  lines.push("SECTION D: LANGUAGE PROFICIENCY");
  lines.push("───────────────────────────────────────────────────────");
  profile.languages.forEach(lang => {
    lines.push(
      `${lang.language}: Speak (${lang.speak}), Read (${lang.read}), Write (${lang.write})`
    );
  });
  lines.push("");

  lines.push("SECTION E: QUALIFICATIONS");
  lines.push("───────────────────────────────────────────────────────");
  profile.qualifications.forEach(qual => {
    lines.push(
      `${qual.qualification} - ${qual.institution} (${qual.yearObtained})`
    );
  });
  lines.push("");

  lines.push("SECTION F: WORK EXPERIENCE");
  lines.push("───────────────────────────────────────────────────────");
  profile.workExperience.forEach(exp => {
    lines.push(`${exp.postHeld} at ${exp.employerName}`);
    lines.push(`  Period: ${exp.startDate} to ${exp.endDate}`);
    lines.push(`  Reason for Leaving: ${exp.reasonForLeaving}`);
  });
  lines.push("");

  lines.push("SECTION G: REFERENCES");
  lines.push("───────────────────────────────────────────────────────");
  profile.references.forEach(ref => {
    lines.push(`${ref.name} (${ref.relationship})`);
    lines.push(`  Contact: ${ref.contactNumber}`);
  });
  lines.push("");

  lines.push("═══════════════════════════════════════════════════════");
  lines.push(`Generated: ${new Date().toISOString()}`);
  lines.push("═══════════════════════════════════════════════════════");

  return lines.join("\n");
}

/**
 * Download file to user's device
 */
function downloadFile(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Format date for filename
 */
function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

/**
 * Validate Z83 profile is ready for export
 */
export function isZ83ReadyForExport(profile: Z83Profile): {
  isReady: boolean;
  missingFields: string[];
} {
  const missingFields: string[] = [];

  // Check required identity fields
  if (!profile.identity.surname) missingFields.push("Surname");
  if (!profile.identity.firstNames) missingFields.push("First Names");
  if (!profile.identity.dateOfBirth) missingFields.push("Date of Birth");
  if (!profile.identity.gender) missingFields.push("Gender");
  if (!profile.identity.race) missingFields.push("Race");

  // Check required contact fields
  if (!profile.contact.emailAddress) missingFields.push("Email Address");
  if (!profile.contact.contactNumber) missingFields.push("Contact Number");
  if (!profile.contact.preferredMethod)
    missingFields.push("Preferred Contact Method");

  // Check at least one of each section
  if (profile.languages.length === 0)
    missingFields.push("At least one language");
  if (profile.qualifications.length === 0)
    missingFields.push("At least one qualification");
  if (profile.workExperience.length === 0)
    missingFields.push("At least one work experience");
  if (profile.references.length < 2)
    missingFields.push("At least two references");

  // Check declaration
  if (!profile.declaration.accepted)
    missingFields.push("Declaration acceptance");

  return {
    isReady: missingFields.length === 0,
    missingFields,
  };
}
