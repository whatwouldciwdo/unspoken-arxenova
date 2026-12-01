import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { H3Event } from "h3";

const COOKIE_NAME = "mosby_admin_session";

// Reads runtime .env directly from disk so ADMIN_PASSWORD works in PM2/Nitro production without needing NUXT_ prefix or rebuild!
function readRuntimeEnv(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    const envPath = path.resolve(process.cwd(), ".env");
    if (fs.existsSync(envPath)) {
      const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
      for (const raw of lines) {
        const line = raw.trim();
        if (!line || line.startsWith("#") || line.startsWith("//")) continue;
        const eq = line.indexOf("=");
        if (eq === -1) continue;
        const k = line.slice(0, eq).trim();
        const v = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
        out[k] = v;
      }
    }
  } catch {
    // ignore
  }
  return out;
}

export function getAdminCredentials(event: H3Event) {
  const diskEnv = readRuntimeEnv();
  const config = useRuntimeConfig(event);
  const adminPassword =
    diskEnv.ADMIN_PASSWORD ||
    process.env.ADMIN_PASSWORD ||
    process.env.NUXT_ADMIN_PASSWORD ||
    config.adminPassword ||
    "admin123";
  const sessionSecret =
    diskEnv.SESSION_SECRET ||
    process.env.SESSION_SECRET ||
    process.env.NUXT_SESSION_SECRET ||
    config.sessionSecret ||
    "mosby-secret-key-change-me";
  return { adminPassword, sessionSecret };
}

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
  const { sessionSecret } = getAdminCredentials(event);
  const token = getCookie(event, COOKIE_NAME);
  return verifyToken(token, sessionSecret);
}

export function requireAdmin(event: H3Event): void {
  if (!isAdminAuthenticated(event)) {
    throw createError({ statusCode: 401, statusMessage: "Unauthorized — silakan login di /admin" });
  }
}

export function setAdminSession(event: H3Event): void {
  const { sessionSecret } = getAdminCredentials(event);
  const payload = `admin:${Date.now()}`;
  const token = signToken(payload, sessionSecret);
  setCookie(event, COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearAdminSession(event: H3Event): void {
  deleteCookie(event, COOKIE_NAME, { path: "/" });
}
