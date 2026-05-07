/**
 * South African ID Number Parser
 * 
 * Format: YYMMDDGGGGGCC
 * - YYMMDD: Date of birth
 * - GGGGG: Gender and sequence (0000-4999 = Female, 5000-9999 = Male)
 * - C: Citizenship (0 = SA Citizen, 1 = Permanent Resident)
 * - C: Check digit (Luhn algorithm)
 */

export interface ParsedIDNumber {
  isValid: boolean;
  errors: string[];
  dateOfBirth?: string; // YYYY-MM-DD
  gender?: 'Male' | 'Female';
  isSACitizen?: boolean;
  isPermanentResident?: boolean;
  age?: number;
}

/**
 * Validate ID number format and checksum
 */
export function validateIDNumber(idNumber: string): boolean {
  // Remove spaces and hyphens
  const cleaned = idNumber.replace(/[\s-]/g, '');

  // Must be exactly 13 digits
  if (!/^\d{13}$/.test(cleaned)) {
    return false;
  }

  // Validate checksum using Luhn algorithm
  return validateLuhnChecksum(cleaned);
}

/**
 * Validate Luhn checksum for ID number
 */
function validateLuhnChecksum(idNumber: string): boolean {
  let sum = 0;
  let isEven = false;

  // Process digits from right to left, excluding the check digit
  for (let i = idNumber.length - 2; i >= 0; i--) {
    let digit = parseInt(idNumber[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === parseInt(idNumber[12], 10);
}

/**
 * Parse South African ID number and extract information
 */
export function parseIDNumber(idNumber: string): ParsedIDNumber {
  const errors: string[] = [];
  const cleaned = idNumber.replace(/[\s-]/g, '');

  // Validate format
  if (!/^\d{13}$/.test(cleaned)) {
    errors.push('ID number must be exactly 13 digits');
    return { isValid: false, errors };
  }

  // Validate checksum
  if (!validateLuhnChecksum(cleaned)) {
    errors.push('Invalid ID number checksum');
    return { isValid: false, errors };
  }

  // Extract components
  const yy = parseInt(cleaned.substring(0, 2), 10);
  const mm = parseInt(cleaned.substring(2, 4), 10);
  const dd = parseInt(cleaned.substring(4, 6), 10);
  const genderSequence = parseInt(cleaned.substring(6, 11), 10);
  const citizenship = parseInt(cleaned[10], 10);
  const permanent = parseInt(cleaned[11], 10);

  // Validate date components
  if (mm < 1 || mm > 12) {
    errors.push('Invalid month in ID number');
  }
  if (dd < 1 || dd > 31) {
    errors.push('Invalid day in ID number');
  }

  if (errors.length > 0) {
    return { isValid: false, errors };
  }

  // Determine century (assume 1900s for yy >= 50, 2000s for yy < 50)
  const century = yy >= 50 ? 1900 : 2000;
  const fullYear = century + yy;

  // Format date
  const monthStr = String(mm).padStart(2, '0');
  const dayStr = String(dd).padStart(2, '0');
  const dateOfBirth = `${fullYear}-${monthStr}-${dayStr}`;

  // Determine gender (0000-4999 = Female, 5000-9999 = Male)
  const gender = genderSequence < 5000 ? 'Female' : 'Male';

  // Determine citizenship
  const isSACitizen = citizenship === 0;
  const isPermanentResident = permanent === 1;

  // Calculate age
  const today = new Date();
  const birthDate = new Date(fullYear, mm - 1, dd);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dd)) {
    age--;
  }

  // Validate age (must be at least 18)
  if (age < 18) {
    errors.push('Applicant must be at least 18 years old');
  }

  return {
    isValid: errors.length === 0,
    errors,
    dateOfBirth,
    gender,
    isSACitizen,
    isPermanentResident,
    age,
  };
}

/**
 * Mask ID number for display (show only first 6 and last 3 digits)
 */
export function maskIDNumber(idNumber: string): string {
  const cleaned = idNumber.replace(/[\s-]/g, '');
  if (cleaned.length !== 13) return idNumber;
  return `${cleaned.substring(0, 6)} **** ${cleaned.substring(10)}`;
}

/**
 * Format ID number with spaces for readability
 */
export function formatIDNumber(idNumber: string): string {
  const cleaned = idNumber.replace(/[\s-]/g, '');
  if (cleaned.length !== 13) return idNumber;
  return `${cleaned.substring(0, 6)} ${cleaned.substring(6, 11)} ${cleaned.substring(11)}`;
}
