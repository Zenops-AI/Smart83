/**
 * Smart83 Profile Validation Engine
 *
 * Validates Z83 profile fields against government requirements
 */

import type { Z83Profile } from "@/types/z83";
import { validateIDNumber } from "./idNumberParser";

export interface FieldError {
  field: string;
  message: string;
  severity: "error" | "warning";
}

export interface ValidationResult {
  isValid: boolean;
  completionPercentage: number;
  errors: FieldError[];
  warnings: FieldError[];
  missingFields: string[];
}

// Email regex pattern
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Phone number regex (South African format)
const PHONE_REGEX = /^(\+27|0)[0-9]{9}$/;

// Required fields for each section
const REQUIRED_FIELDS = {
  identity: [
    "surname",
    "firstNames",
    "dateOfBirth",
    "identityNumber",
    "race",
    "gender",
    "saCitizenship",
  ],
  contact: ["preferredMethod", "emailAddress", "contactNumber"],
  languages: [], // At least one language required
  qualifications: [], // At least one qualification required
  workExperience: [], // At least one job required
  references: [], // At least two references required
  declaration: ["accepted"],
};

/**
 * Validate individual field
 */
function validateField(field: string, value: unknown): FieldError | null {
  // Surname validation
  if (field === "surname") {
    if (!value || String(value).trim().length === 0) {
      return { field, message: "Surname is required", severity: "error" };
    }
    if (String(value).length < 2) {
      return {
        field,
        message: "Surname must be at least 2 characters",
        severity: "error",
      };
    }
    return null;
  }

  // First names validation
  if (field === "firstNames") {
    if (!value || String(value).trim().length === 0) {
      return { field, message: "First names are required", severity: "error" };
    }
    if (String(value).length < 2) {
      return {
        field,
        message: "First names must be at least 2 characters",
        severity: "error",
      };
    }
    return null;
  }

  // Date of birth validation
  if (field === "dateOfBirth") {
    if (!value) {
      return { field, message: "Date of birth is required", severity: "error" };
    }
    const date = new Date(String(value));
    if (isNaN(date.getTime())) {
      return { field, message: "Invalid date format", severity: "error" };
    }
    const age = new Date().getFullYear() - date.getFullYear();
    if (age < 18) {
      return {
        field,
        message: "You must be at least 18 years old",
        severity: "error",
      };
    }
    return null;
  }

  // ID number validation
  if (field === "identityNumber") {
    if (!value) {
      return { field, message: "ID number is required", severity: "error" };
    }
    if (!validateIDNumber(String(value))) {
      return {
        field,
        message: "Invalid ID number format or checksum",
        severity: "error",
      };
    }
    return null;
  }

  // Email validation
  if (field === "emailAddress") {
    if (!value) {
      return { field, message: "Email address is required", severity: "error" };
    }
    if (!EMAIL_REGEX.test(String(value))) {
      return {
        field,
        message: "Invalid email address format",
        severity: "error",
      };
    }
    return null;
  }

  // Phone number validation
  if (field === "contactNumber") {
    if (!value) {
      return {
        field,
        message: "Contact number is required",
        severity: "error",
      };
    }
    const phone = String(value).replace(/[\s-]/g, "");
    if (!PHONE_REGEX.test(phone)) {
      return {
        field,
        message: "Invalid phone number. Use format: +27XXXXXXXXX or 0XXXXXXXXX",
        severity: "error",
      };
    }
    return null;
  }

  // Gender validation
  if (field === "gender") {
    if (!value || !["Male", "Female"].includes(String(value))) {
      return { field, message: "Please select a gender", severity: "error" };
    }
    return null;
  }

  // Race validation
  if (field === "race") {
    if (
      !value ||
      !["African", "Coloured", "Indian", "White"].includes(String(value))
    ) {
      return {
        field,
        message: "Please select a race category",
        severity: "error",
      };
    }
    return null;
  }

  // Preferred contact method validation
  if (field === "preferredMethod") {
    if (!value || !["Email", "Telephone", "Post"].includes(String(value))) {
      return {
        field,
        message: "Please select a preferred contact method",
        severity: "error",
      };
    }
    return null;
  }

  // Declaration validation
  if (field === "accepted") {
    if (value !== true) {
      return {
        field,
        message: "You must accept the declaration to proceed",
        severity: "error",
      };
    }
    return null;
  }

  return null;
}

/**
 * Validate entire Z83 profile
 */
export function validateProfile(profile: Z83Profile): ValidationResult {
  const errors: FieldError[] = [];
  const warnings: FieldError[] = [];
  const missingFields: string[] = [];

  let completedFields = 0;
  let totalFields = 0;

  // Validate identity section
  for (const field of REQUIRED_FIELDS.identity) {
    totalFields++;
    const value = (profile.identity as unknown as Record<string, unknown>)[
      field
    ];
    if (value) completedFields++;

    const error = validateField(field, value);
    if (error) {
      errors.push(error);
    } else if (!value || (typeof value === "string" && value.trim() === "")) {
      missingFields.push(field);
    }
  }

  // Validate contact section
  for (const field of REQUIRED_FIELDS.contact) {
    totalFields++;
    const value = (profile.contact as unknown as Record<string, unknown>)[
      field
    ];
    if (value) completedFields++;

    const error = validateField(field, value);
    if (error) {
      errors.push(error);
    } else if (!value || (typeof value === "string" && value.trim() === "")) {
      missingFields.push(field);
    }
  }

  // Validate languages (at least one required)
  totalFields++;
  if (profile.languages.length > 0) {
    completedFields++;
  } else {
    missingFields.push("At least one language");
  }

  // Validate qualifications (at least one required)
  totalFields++;
  if (profile.qualifications.length > 0) {
    completedFields++;
  } else {
    missingFields.push("At least one qualification");
  }

  // Validate work experience (at least one required)
  totalFields++;
  if (profile.workExperience.length > 0) {
    completedFields++;
  } else {
    missingFields.push("At least one work experience entry");
  }

  // Validate references (at least two required)
  totalFields++;
  if (profile.references.length >= 2) {
    completedFields++;
  } else if (profile.references.length === 1) {
    warnings.push({
      field: "references",
      message: "At least 2 references are recommended",
      severity: "warning",
    });
  } else {
    missingFields.push("At least two references");
  }

  // Validate declaration
  totalFields++;
  if (profile.declaration.accepted) {
    completedFields++;
  } else {
    missingFields.push("Declaration must be accepted");
  }

  const completionPercentage = Math.round(
    (completedFields / totalFields) * 100
  );

  return {
    isValid: errors.length === 0,
    completionPercentage,
    errors,
    warnings,
    missingFields,
  };
}

/**
 * Get field-specific validation error
 */
export function getFieldError(
  field: string,
  value: unknown
): FieldError | null {
  return validateField(field, value);
}

/**
 * Check if a specific section is complete
 */
export function isSectionComplete(
  section:
    | "identity"
    | "contact"
    | "languages"
    | "qualifications"
    | "experience"
    | "references",
  profile: Z83Profile
): boolean {
  switch (section) {
    case "identity":
      return REQUIRED_FIELDS.identity.every(
        field => (profile.identity as unknown as Record<string, unknown>)[field]
      );
    case "contact":
      return REQUIRED_FIELDS.contact.every(
        field => (profile.contact as unknown as Record<string, unknown>)[field]
      );
    case "languages":
      return profile.languages.length > 0;
    case "qualifications":
      return profile.qualifications.length > 0;
    case "experience":
      return profile.workExperience.length > 0;
    case "references":
      return profile.references.length >= 2;
    default:
      return false;
  }
}
