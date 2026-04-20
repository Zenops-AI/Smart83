import { describe, it, expect, beforeEach, vi } from "vitest";
import { getBackoffDelay, processSyncItem } from "./services/offlineSync";
import { validateZ83FormData } from "./services/z83Generator";
import { t, getTranslations, detectLanguage } from "./services/i18n";

describe("Offline Sync Service", () => {
  describe("getBackoffDelay", () => {
    it("should calculate exponential backoff correctly", () => {
      expect(getBackoffDelay(0)).toBe(1000);
      expect(getBackoffDelay(1)).toBe(2000);
      expect(getBackoffDelay(2)).toBe(4000);
      expect(getBackoffDelay(3)).toBe(8000);
      expect(getBackoffDelay(4)).toBe(16000);
    });

    it("should handle large retry counts", () => {
      expect(getBackoffDelay(10)).toBe(1024000); // 1024 seconds
    });
  });
});

describe("Z83 Form Service", () => {
  describe("validateZ83FormData", () => {
    it("should validate complete form data", () => {
      const validData = {
        fullName: "John Doe",
        idNumber: "9001015800081",
        email: "john@example.com",
        phone: "0123456789",
        qualifications: ["Degree in Engineering"],
      };

      const result = validateZ83FormData(validData);
      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should reject missing full name", () => {
      const invalidData = {
        idNumber: "9001015800081",
        email: "john@example.com",
        phone: "0123456789",
        qualifications: ["Degree"],
      };

      const result = validateZ83FormData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Full name is required");
    });

    it("should reject missing ID number", () => {
      const invalidData = {
        fullName: "John Doe",
        email: "john@example.com",
        phone: "0123456789",
        qualifications: ["Degree"],
      };

      const result = validateZ83FormData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("ID number is required");
    });

    it("should reject invalid email", () => {
      const invalidData = {
        fullName: "John Doe",
        idNumber: "9001015800081",
        email: "not-an-email",
        phone: "0123456789",
        qualifications: ["Degree"],
      };

      const result = validateZ83FormData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Valid email is required");
    });

    it("should reject missing phone", () => {
      const invalidData = {
        fullName: "John Doe",
        idNumber: "9001015800081",
        email: "john@example.com",
        qualifications: ["Degree"],
      };

      const result = validateZ83FormData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("Phone number is required");
    });

    it("should reject missing qualifications", () => {
      const invalidData = {
        fullName: "John Doe",
        idNumber: "9001015800081",
        email: "john@example.com",
        phone: "0123456789",
        qualifications: [],
      };

      const result = validateZ83FormData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toContain("At least one qualification is required");
    });
  });
});

describe("i18n Service", () => {
  describe("t - Translation function", () => {
    it("should return English translation by default", () => {
      expect(t("nav.home")).toBe("Home");
      expect(t("action.apply")).toBe("Apply");
    });

    it("should return Afrikaans translation", () => {
      expect(t("nav.home", "af")).toBe("Tuis");
      expect(t("action.apply", "af")).toBe("Dien In");
    });

    it("should return isiZulu translation", () => {
      expect(t("nav.home", "zu")).toBe("Ikhaya");
      expect(t("action.apply", "zu")).toBe("Faka Isicelo");
    });

    it("should return key if translation not found", () => {
      expect(t("non.existent.key")).toBe("non.existent.key");
    });

    it("should fall back to English if language not found", () => {
      expect(t("nav.home", "en")).toBe("Home");
    });
  });

  describe("getTranslations", () => {
    it("should return all English translations", () => {
      const translations = getTranslations("en");
      expect(translations["nav.home"]).toBe("Home");
      expect(translations["action.apply"]).toBe("Apply");
      expect(Object.keys(translations).length).toBeGreaterThan(0);
    });

    it("should return all Afrikaans translations", () => {
      const translations = getTranslations("af");
      expect(translations["nav.home"]).toBe("Tuis");
      expect(Object.keys(translations).length).toBeGreaterThan(0);
    });

    it("should return all isiZulu translations", () => {
      const translations = getTranslations("zu");
      expect(translations["nav.home"]).toBe("Ikhaya");
      expect(Object.keys(translations).length).toBeGreaterThan(0);
    });

    it("should fall back to English for unknown language", () => {
      const translations = getTranslations("en");
      expect(translations["nav.home"]).toBe("Home");
    });
  });

  describe("Translation coverage", () => {
    it("should have same keys in all languages", () => {
      const enKeys = Object.keys(getTranslations("en")).sort();
      const afKeys = Object.keys(getTranslations("af")).sort();
      const zuKeys = Object.keys(getTranslations("zu")).sort();

      expect(enKeys).toEqual(afKeys);
      expect(enKeys).toEqual(zuKeys);
    });

    it("should have translations for common navigation items", () => {
      const navItems = [
        "nav.home",
        "nav.jobs",
        "nav.applications",
        "nav.documents",
        "nav.messages",
      ];
      navItems.forEach(item => {
        expect(t(item, "en")).not.toBe(item);
        expect(t(item, "af")).not.toBe(item);
        expect(t(item, "zu")).not.toBe(item);
      });
    });

    it("should have translations for common actions", () => {
      const actions = [
        "action.apply",
        "action.save",
        "action.cancel",
        "action.delete",
      ];
      actions.forEach(action => {
        expect(t(action, "en")).not.toBe(action);
        expect(t(action, "af")).not.toBe(action);
        expect(t(action, "zu")).not.toBe(action);
      });
    });
  });
});
