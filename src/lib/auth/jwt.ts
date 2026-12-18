import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "occasions-florist-calicut-secret-2026-secure-jwt";
const TOKEN_EXPIRY = "7d";

export interface TokenPayload {
  userId: string;
  email: string;
  name: string;
  role: "customer" | "admin";
}

export function signUserToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

export function verifyUserToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Extracts authenticated user from request headers or cookies
 */
export type AuthFailureReason = "missing_token" | "expired_token" | "invalid_token";

export interface AuthInspectionResult {
  user: (TokenPayload & { id: string }) | null;
  reason?: AuthFailureReason;
}

export interface AdminAuthResult {
  ok: boolean;
  status: 200 | 401 | 403;
  user?: TokenPayload & { id: string };
  error?: string;
}

const ADMIN_ROLES = new Set(["admin", "superadmin"]);

export function normalizeUserRole(role?: string | null): string {
  return String(role || "").trim().toLowerCase();
}

export function isAdminRole(role?: string | null): boolean {
  return ADMIN_ROLES.has(normalizeUserRole(role));
}

export function isSecureRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto");
  if (forwardedProto) {
    return forwardedProto.split(",")[0].trim().toLowerCase() === "https";
  }
  const forwarded = request.headers.get("forwarded");
  if (forwarded) {
    const protoMatch = forwarded.match(/proto=([^;,\s]+)/i);
    if (protoMatch) {
      return protoMatch[1].trim().replace(/^"|"$/g, "").toLowerCase() === "https";
    }
  }
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return process.env.NODE_ENV === "production";
  }
}

function safeDecodeCookieValue(raw: string): string {
  const unquoted = raw.trim().replace(/^"|"$/g, "");
  try {
    return decodeURIComponent(unquoted);
  } catch {
    return unquoted;
  }
}

function collectCandidateTokens(request: Request): string[] {
  const candidates: string[] = [];

  // 1. Authorization header: Bearer <token>
  const authHeader = request.headers.get("authorization");
  if (authHeader && /^Bearer\s+/i.test(authHeader)) {
    const bearer = authHeader.replace(/^Bearer\s+/i, "").trim();
    if (bearer && bearer !== "null" && bearer !== "undefined") {
      candidates.push(bearer);
    }
  }

  // 2. Cookie header: prioritize occasions_token before legacy/auxiliary cookie names
  const cookieHeader = request.headers.get("cookie");
  if (cookieHeader) {
    const cookiesByName: Record<string, string[]> = {
      occasions_token: [],
      occasions_auth_token: [],
      token: [],
    };

    for (const part of cookieHeader.split(";")) {
      const eqIndex = part.indexOf("=");
      if (eqIndex <= 0) continue;
      const name = part.slice(0, eqIndex).trim();
      if (!(name in cookiesByName)) continue;
      const value = safeDecodeCookieValue(part.slice(eqIndex + 1));
      if (value && value !== "null" && value !== "undefined") {
        cookiesByName[name].push(value);
      }
    }

    candidates.push(
      ...cookiesByName.occasions_token,
      ...cookiesByName.occasions_auth_token,
      ...cookiesByName.token
    );
  }

  return Array.from(new Set(candidates));
}

function isJwtExpiredShape(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const json = Buffer.from(parts[1], "base64url").toString("utf8");
    const decoded = JSON.parse(json);
    return typeof decoded?.exp === "number" && decoded.exp * 1000 < Date.now();
  } catch {
    return false;
  }
}

export function inspectAuthenticatedUser(request: Request): AuthInspectionResult {
  const candidates = collectCandidateTokens(request);
  if (candidates.length === 0) {
    return { user: null, reason: "missing_token" };
  }

  let sawExpired = false;
  for (const token of candidates) {
    const payload = verifyUserToken(token);
    if (payload) {
      const normalizedRole = normalizeUserRole(payload.role);
      return {
        user: {
          ...payload,
          role: (normalizedRole === "admin" || normalizedRole === "superadmin"
            ? "admin"
            : "customer") as "customer" | "admin",
          id: payload.userId,
        },
      };
    }
    if (isJwtExpiredShape(token)) {
      sawExpired = true;
    }
  }

  return {
    user: null,
    reason: sawExpired ? "expired_token" : "invalid_token",
  };
}

export function getAuthenticatedUser(request: Request): (TokenPayload & { id: string }) | null {
  return inspectAuthenticatedUser(request).user;
}

export async function requireAdminAuth(request: Request): Promise<AdminAuthResult> {
  const { user, reason } = inspectAuthenticatedUser(request);

  if (!user) {
    const error =
      reason === "expired_token"
        ? "Your admin session has expired. Please sign in again."
        : reason === "invalid_token"
        ? "Invalid authentication session. Please sign in again."
        : "Authentication required. Please sign in with an admin account.";
    return { ok: false, status: 401, error };
  }

  try {
    const { query } = await import("@/lib/db/mysql");
    const rows = await query<import("mysql2").RowDataPacket[]>(
      `SELECT id, name, email, role
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [user.userId]
    );

    if (!rows || rows.length === 0) {
      return {
        ok: false,
        status: 401,
        error: "Authenticated account no longer exists. Please sign in again.",
      };
    }

    const dbUser = rows[0];
    if (!isAdminRole(dbUser.role)) {
      return {
        ok: false,
        status: 403,
        error: `Forbidden: Admin access required. Signed in as ${dbUser.email || user.email} (${normalizeUserRole(dbUser.role) || "customer"}).`,
      };
    }

    return {
      ok: true,
      status: 200,
      user: {
        ...user,
        name: dbUser.name || user.name,
        email: dbUser.email || user.email,
        role: "admin",
      },
    };
  } catch (dbErr) {
    console.warn("[Auth] Failed to verify admin role against database, falling back to verified JWT claim:", dbErr);
    if (!isAdminRole(user.role)) {
      return {
        ok: false,
        status: 403,
        error: "Forbidden: Admin access required.",
      };
    }
    return { ok: true, status: 200, user };
  }
}
