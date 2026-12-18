import { createHmac, timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE = "nisaghar_admin";
const TOKEN_MESSAGE = "nisaghar-admin-v1";

/**
 * Simple single-password admin login.
 * - ADMIN_PASSWORD set: login required everywhere; the cookie holds an
 *   HMAC of a fixed message keyed by the password (never the password itself).
 * - ADMIN_PASSWORD unset in development: admin is open, with a visible
 *   dev-mode note in the dashboard, so local testing is easy.
 * - ADMIN_PASSWORD unset in production: admin stays locked (login returns 503).
 */
export function adminPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

export function isDevOpenAdmin(): boolean {
  return !adminPasswordConfigured() && process.env.NODE_ENV !== "production";
}

function expectedToken(): string {
  return createHmac("sha256", process.env.ADMIN_PASSWORD as string)
    .update(TOKEN_MESSAGE)
    .digest("hex");
}

export function checkPassword(candidate: string): boolean {
  if (!adminPasswordConfigured()) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(process.env.ADMIN_PASSWORD as string);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function adminCookieValue(): string {
  return expectedToken();
}

export function isAdminRequest(request: NextRequest): boolean {
  if (isDevOpenAdmin()) return true;
  if (!adminPasswordConfigured()) return false;
  const cookie = request.cookies.get(ADMIN_COOKIE)?.value;
  if (!cookie) return false;
  const a = Buffer.from(cookie);
  const b = Buffer.from(expectedToken());
  return a.length === b.length && timingSafeEqual(a, b);
}
