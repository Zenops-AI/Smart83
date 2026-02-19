import {
  isValidEmail,
  isValidSAIDNumber,
  isValidPhoneNumber,
  validatePasswordStrength,
  sanitizeInput,
  maskSensitiveData,
} from '../../utils/security';

describe('Security Utilities', () => {
  describe('isValidEmail', () => {
    it('should validate correct email addresses', () => {
      expect(isValidEmail('test@example.com')).toBe(true);
      expect(isValidEmail('user.name@domain.co.za')).toBe(true);
    });

    it('should reject invalid email addresses', () => {
      expect(isValidEmail('invalid')).toBe(false);
      expect(isValidEmail('test@')).toBe(false);
      expect(isValidEmail('@example.com')).toBe(false);
    });
  });

  describe('isValidSAIDNumber', () => {
    it('should validate correct SA ID numbers', () => {
      expect(isValidSAIDNumber('9001015009087')).toBe(true); // Valid SA ID
    });

    it('should reject invalid SA ID numbers', () => {
      expect(isValidSAIDNumber('1234567890123')).toBe(false); // Invalid checksum
      expect(isValidSAIDNumber('12345')).toBe(false); // Too short
      expect(isValidSAIDNumber('abcd567890123')).toBe(false); // Contains letters
    });
  });

  describe('isValidPhoneNumber', () => {
    it('should validate correct SA phone numbers', () => {
      expect(isValidPhoneNumber('0821234567')).toBe(true);
      expect(isValidPhoneNumber('+27821234567')).toBe(true);
      expect(isValidPhoneNumber('082 123 4567')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
      expect(isValidPhoneNumber('123')).toBe(false);
      expect(isValidPhoneNumber('0001234567')).toBe(false); // Invalid prefix
    });
  });

  describe('validatePasswordStrength', () => {
    it('should accept strong passwords', () => {
      const result = validatePasswordStrength('StrongPass123!');
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject weak passwords', () => {
      const result = validatePasswordStrength('weak');
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should require minimum length', () => {
      const result = validatePasswordStrength('Short1!');
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Password must be at least 8 characters');
    });
  });

  describe('sanitizeInput', () => {
    it('should remove HTML tags', () => {
      expect(sanitizeInput('<script>alert("xss")</script>')).toBe('scriptalert("xss")/script');
    });

    it('should remove quotes', () => {
      expect(sanitizeInput('test"value')).toBe('testvalue');
    });

    it('should trim whitespace', () => {
      expect(sanitizeInput('  test  ')).toBe('test');
    });
  });

  describe('maskSensitiveData', () => {
    it('should mask data correctly', () => {
      expect(maskSensitiveData('1234567890', 4)).toBe('1234******');
      expect(maskSensitiveData('secret', 2)).toBe('se****');
    });

    it('should mask short strings completely', () => {
      expect(maskSensitiveData('abc', 4)).toBe('***');
    });
  });
});
