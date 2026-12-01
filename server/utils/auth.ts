import crypto from "node:crypto";
import type { H3Event } from "h3";

const COOKIE_NAME = "mosby_admin_session";

function signToken(payload: string, secret: string): string {
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined, secret: string): boolean {
  if (!token || !token.includes(".")) return false;
  const idx = token.lastIndexOf(".");
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  if (sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected));
}

export function isAdminAuthenticated(event: H3Event): boolean {
  const config = useRuntimeConfig(event);
  const token = getCookie(event, COOKIE_NAME);
  return verifyToken(token, config.sessionSecret);
}

export function requireAdmin(event: H3Event): void {
  if (!isAdminAuthenticated(event)) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized — silakan login di /admin" });
  }
}

export function setAdminSession(event: H3Event): void {
  const config = useRuntimeConfig(event);
  const payload = `admin:${Date.now()}`;
  const token = signToken(payload, config.sessionSecret);
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 hari
  });
}

export function clearAdminSession(event: H3Event): void {
  deleteCookie(event, COOKIE_NAME, { path: "/" });
}
