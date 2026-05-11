/**
 * Z83 PDF Generation Service
 * Generates Z83 forms with pre-filled user data and document attachments
 */

import { PDFDocument, rgb } from 'pdf-lib';
import { getUserDocuments } from '../db';

export interface Z83FormData {
  fullName: string;
  idNumber: string;
  dateOfBirth: string;
  citizenship: string;
  gender: string;
  email: string;
  phone: string;
  address: string;
  qualifications: string[];
  experience: string;
  languages: string[];
  references: Array<{
    name: string;
    position: string;
    contact: string;
  }>;
}

/**
 * Generate a Z83 PDF form with pre-filled data
 */
export async function generateZ83PDF(formData: Z83FormData): Promise<Buffer> {
  try {
    // Create a new PDF document
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 size
    const { width, height } = page.getSize();

    const fontSize = 11;
    const margin = 40;
    let yPosition = height - margin;

    // Helper function to add text
    const addText = (text: string, x: number = margin, size: number = fontSize) => {
      page.drawText(text, {
        x,
        y: yPosition,
        size,
        color: rgb(0, 0, 0),
      });
      yPosition -= size + 8;
    };

    // Header
    addText('Z83 - APPLICATION FOR EMPLOYMENT IN THE PUBLIC SERVICE', margin, 14);
    yPosition -= 10;

    // Section A: Personal Information
    addText('SECTION A: PERSONAL INFORMATION', margin, 12);
    addText(`Full Name: ${formData.fullName}`);
    addText(`ID Number: ${formData.idNumber}`);
    addText(`Date of Birth: ${formData.dateOfBirth}`);
    addText(`Citizenship: ${formData.citizenship}`);
    addText(`Gender: ${formData.gender}`);
    yPosition -= 10;

    // Section B: Contact Details
    addText('SECTION B: CONTACT DETAILS', margin, 12);
    addText(`Email: ${formData.email}`);
    addText(`Phone: ${formData.phone}`);
    addText(`Address: ${formData.address}`);
    yPosition -= 10;

    // Section C: Qualifications
    addText('SECTION C: QUALIFICATIONS', margin, 12);
    formData.qualifications.forEach(qual => {
      addText(`• ${qual}`);
    });
    yPosition -= 10;

    // Section D: Experience
    addText('SECTION D: EXPERIENCE', margin, 12);
    addText(formData.experience);
    yPosition -= 10;

    // Section E: Languages
    addText('SECTION E: LANGUAGES', margin, 12);
    formData.languages.forEach(lang => {
      addText(`• ${lang}`);
    });
    yPosition -= 10;

    // Section F: References
    addText('SECTION F: REFERENCES', margin, 12);
    formData.references.forEach((ref, index) => {
      addText(`Reference ${index + 1}:`, margin, 10);
      addText(`Name: ${ref.name}`);
      addText(`Position: ${ref.position}`);
      addText(`Contact: ${ref.contact}`);
      yPosition -= 5;
    });

    // Generate PDF
    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
  } catch (error) {
    console.error('Error generating Z83 PDF:', error);
    throw error;
  }
}

/**
 * Generate a Z83 with document attachments
 */
export async function generateZ83WithDocuments(
  userId: number,
  formData: Z83FormData
): Promise<Buffer> {
  try {
    // Generate base Z83
    const pdfBuffer = await generateZ83PDF(formData);

    // Get user documents
    const documents = await getUserDocuments(userId);
    const requiredDocs = documents.filter(doc => ['ID', 'Certificate', 'Z83'].includes(doc.type));

    // Note: In production, you would merge document PDFs here
    // For now, we'll just return the base Z83
    // To implement full merging, use a library like pdf-merge or pdfkit

    return pdfBuffer;
  } catch (error) {
    console.error('Error generating Z83 with documents:', error);
    throw error;
  }
}

/**
 * Validate Z83 form data
 */
export function validateZ83FormData(data: Partial<Z83FormData>): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!data.fullName || data.fullName.trim().length === 0) {
    errors.push('Full name is required');
  }

  if (!data.idNumber || data.idNumber.trim().length === 0) {
    errors.push('ID number is required');
  }

  if (!data.email || !data.email.includes('@')) {
    errors.push('Valid email is required');
  }

  if (!data.phone || data.phone.trim().length === 0) {
    errors.push('Phone number is required');
  }

  if (!data.qualifications || data.qualifications.length === 0) {
    errors.push('At least one qualification is required');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
