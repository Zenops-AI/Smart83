import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import type { User } from "../../drizzle/schema";
import { sdk } from "./sdk";
import { verifyToken } from "../services/jwtAuthService";
import { getDb } from "../db";
import { users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: User | null;
};

/**
 * Extract JWT token from Authorization header
 */
function extractJWTToken(req: CreateExpressContextOptions["req"]): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  return authHeader.slice(7); // Remove "Bearer " prefix
}

/**
 * Authenticate user via JWT token
 */
async function authenticateViaJWT(token: string): Promise<User | null> {
  try {
    const payload = verifyToken(token);
    if (!payload) return null;

    const db = await getDb();
    if (!db) return null;

    const user = await (db as any).query.users.findFirst({
      where: eq(users.id, payload.userId),
    });

    return user || null;
  } catch (error) {
    return null;
  }
}

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: User | null = null;

  // Try JWT authentication first
  const jwtToken = extractJWTToken(opts.req);
  if (jwtToken) {
    user = await authenticateViaJWT(jwtToken);
  }

  // Fall back to Manus OAuth if JWT fails
  if (!user) {
    try {
      user = await sdk.authenticateRequest(opts.req);
    } catch (error) {
      // Authentication is optional for public procedures.
      user = null;
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
