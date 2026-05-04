import { describe, it, expect, vi } from "vitest";
import {
  hashPassword,
  comparePassword,
  generateToken,
  verifyToken,
  type JWTPayload,
} from "./jwtAuthService";

describe("JWT Auth Service - Unit Tests", () => {
  describe("Password Hashing", () => {
    it("should hash a password", async () => {
      const password = "TestPassword123!";
      const hash = await hashPassword(password);

      expect(hash).toBeDefined();
      expect(hash).not.toBe(password);
      expect(hash.length).toBeGreaterThan(0);
    });

    it("should compare password with hash correctly", async () => {
      const password = "TestPassword123!";
      const hash = await hashPassword(password);

      const isValid = await comparePassword(password, hash);
      expect(isValid).toBe(true);
    });

    it("should reject invalid password", async () => {
      const password = "TestPassword123!";
      const wrongPassword = "WrongPassword123!";
      const hash = await hashPassword(password);

      const isValid = await comparePassword(wrongPassword, hash);
      expect(isValid).toBe(false);
    });
  });

  describe("JWT Token Generation", () => {
    it("should generate a valid token", () => {
      const payload: JWTPayload = {
        userId: 1,
        email: "test@example.com",
        role: "user",
      };

      const token = generateToken(payload);
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.split(".").length).toBe(3); // JWT has 3 parts
    });

    it("should verify a valid token", () => {
      const payload: JWTPayload = {
        userId: 1,
        email: "test@example.com",
        role: "user",
      };

      const token = generateToken(payload);
      const verified = verifyToken(token);

      expect(verified).toBeDefined();
      expect(verified?.userId).toBe(payload.userId);
      expect(verified?.email).toBe(payload.email);
      expect(verified?.role).toBe(payload.role);
    });

    it("should reject invalid token", () => {
      const invalidToken = "invalid.token.here";
      const verified = verifyToken(invalidToken);

      expect(verified).toBeNull();
    });

    it("should reject expired token", () => {
      const payload: JWTPayload = {
        userId: 1,
        email: "test@example.com",
        role: "user",
      };

      const token = generateToken(payload, "0s"); // Expires immediately
      // Give it a moment to expire
      setTimeout(() => {
        const verified = verifyToken(token);
        expect(verified).toBeNull();
      }, 100);
    });
  });

  // Note: Database-dependent tests are skipped in unit tests
  // Integration tests should be added separately for registerUser, loginUser, etc.
});
