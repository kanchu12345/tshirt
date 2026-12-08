import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { AdminSessionPayload } from "./cms-types";
import { jsonError } from "./api-helpers";

export const ADMIN_SESSION_COOKIE = "ts_admin_session";
const DEFAULT_SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

const FALLBACK_DEV_USERNAME = "admin";
const FALLBACK_DEV_PASSWORD = "threadandstitch-admin-2026";
const FALLBACK_DEV_SECRET = "thread-and-stitch-dev-session-secret-change-in-prod";

function getAdminConfig() {
  const username = (process.env.ADMIN_USERNAME || FALLBACK_DEV_USERNAME).trim();
  const password = process.env.ADMIN_PASSWORD || FALLBACK_DEV_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET || FALLBACK_DEV_SECRET;

  if (
    process.env.NODE_ENV === "production" &&
    (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET)
  ) {
    console.warn(
      "[Thread & Stitch Auth] WARNING: ADMIN_PASSWORD or ADMIN_SESSION_SECRET is not set. Using fallback defaults — configure strong secrets in production!"
    );
  }

  return { username, password, secret };
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Perform dummy comparison to keep timing consistent
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

function signPayload(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  const config = getAdminConfig();
  const userMatch = safeStringEqual(username.trim(), config.username);
  const passMatch = safeStringEqual(password, config.password);
  return userMatch && passMatch;
}

export function createAdminSessionToken(
  username: string,
  ttlSeconds = DEFAULT_SESSION_TTL_SECONDS
): { token: string; expiresAt: number } {
  const { secret } = getAdminConfig();
  const nowSec = Math.floor(Date.now() / 1000);
  const expSec = nowSec + ttlSeconds;
  const payload: AdminSessionPayload = {
    sub: username,
    role: "admin",
    iat: nowSec,
    exp: expSec,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = signPayload(payloadB64, secret);
  return {
    token: `${payloadB64}.${signature}`,
    expiresAt: expSec * 1000,
  };
}

export function verifyAdminSessionToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, signature] = parts;
  if (!payloadB64 || !signature) return null;

  const { secret } = getAdminConfig();
  const expectedSig = signPayload(payloadB64, secret);
  if (!safeStringEqual(signature, expectedSig)) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as AdminSessionPayload;

    if (
      !decoded ||
      decoded.role !== "admin" ||
      typeof decoded.sub !== "string" ||
      typeof decoded.exp !== "number"
    ) {
      return null;
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (decoded.exp <= nowSec) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}

function parseCookieHeader(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const segments = cookieHeader.split(";");
  for (const segment of segments) {
    const eqIndex = segment.indexOf("=");
    if (eqIndex === -1) continue;
    const key = segment.slice(0, eqIndex).trim();
    if (key === name) {
      return decodeURIComponent(segment.slice(eqIndex + 1).trim());
    }
  }
  return undefined;
}

export async function getAdminSession(request?: Request): Promise<AdminSessionPayload | null> {
  let token: string | undefined;

  if (request) {
    token = parseCookieHeader(request.headers.get("cookie"), ADMIN_SESSION_COOKIE);
  }

  if (!token) {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    } catch {
      // Called outside Next.js request scope
    }
  }

  return verifyAdminSessionToken(token);
}

export async function requireAdminSession(
  request?: Request
): Promise<
  { ok: true; session: AdminSessionPayload } | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession(request);
  if (!session) {
    return {
      ok: false,
      response: jsonError("UNAUTHORIZED", "Admin authentication required.", 401),
    };
  }
  return { ok: true, session };
}

function isHttpsRequest(request?: Request): boolean {
  if (!request) return false;
  const proto = request.headers.get("x-forwarded-proto");
  if (proto) return proto.split(",")[0].trim() === "https";
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}

export function attachAdminSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: number,
  request?: Request
): NextResponse {
  const maxAge = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge,
    secure: isHttpsRequest(request),
  });
  return response;
}

export function clearAdminSessionCookie(
  response: NextResponse,
  request?: Request
): NextResponse {
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: isHttpsRequest(request),
  });
  return response;
}
