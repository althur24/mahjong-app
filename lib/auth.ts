import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "mj_session";
const SESSION_MAX_AGE = 60 * 60 * 24 * 30;
const LOGIN_WINDOW_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 8;

type Sessions = {
  attempts: Map<string, { count: number; firstAt: number }>;
};

const globalStore = globalThis as unknown as { __mjAuth?: Sessions };
const store: Sessions =
  globalStore.__mjAuth ?? (globalStore.__mjAuth = { attempts: new Map() });

function authSecret(): string {
  return process.env.AUTH_SECRET || "mahjong-dev-secret-change-me";
}

export function expectedPin(): string | null {
  const pin = process.env.AUTH_PIN?.trim();
  return pin ? pin : null;
}

export function signSession(): string {
  return createHmac("sha256", authSecret()).update("mahjong-session-v1").digest("hex");
}

export function isValidSession(token: string | undefined): boolean {
  if (!token) return false;
  const expected = signSession();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  };
}

export async function hasValidSession(): Promise<boolean> {
  const jar = await cookies();
  return isValidSession(jar.get(SESSION_COOKIE)?.value);
}

export function checkRateLimit(key: string): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const entry = store.attempts.get(key);

  if (!entry || now - entry.firstAt > LOGIN_WINDOW_MS) {
    store.attempts.set(key, { count: 1, firstAt: now });
    return { ok: true };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return {
      ok: false,
      retryAfterSec: Math.ceil((entry.firstAt + LOGIN_WINDOW_MS - now) / 1000),
    };
  }

  entry.count += 1;
  return { ok: true };
}

export function clearRateLimit(key: string): void {
  store.attempts.delete(key);
}
