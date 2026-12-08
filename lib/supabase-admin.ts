import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { classifySupabaseKey } from "./supabase-key";

let cached: SupabaseClient | null = null;

function normalizeUrl(value: string | undefined): string | null {
  const trimmed = value?.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  if (!/^https?:\/\/[^/\s]+$/i.test(trimmed)) return null;
  return trimmed;
}

function secretKey(): string | null {
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  return key ? key : null;
}

export function getSupabaseConfig() {
  const key = secretKey();
  return {
    url: normalizeUrl(process.env.SUPABASE_URL),
    key,
    keyKind: classifySupabaseKey(key),
  };
}

export function isSupabaseConfigured(): boolean {
  const { url, key } = getSupabaseConfig();
  return Boolean(url && key);
}

export function configIssue(): string | null {
  const { url, key, keyKind } = getSupabaseConfig();

  if (!url) {
    return "SUPABASE_URL belum terbaca di server. Tambahkan di Environment Variables lalu redeploy.";
  }
  if (!key) {
    return "SUPABASE_SECRET_KEY belum terbaca di server. Tambahkan di Environment Variables lalu redeploy.";
  }
  if (keyKind === "publishable") {
    return "SUPABASE_SECRET_KEY berisi publishable key (sb_publishable_...). Ganti dengan secret key (sb_secret_...) di Vercel, lalu redeploy.";
  }
  return null;
}

export function getSupabaseAdmin(): SupabaseClient {
  if (cached) return cached;

  const { url, key } = getSupabaseConfig();
  if (!url || !key) {
    throw new Error("SUPABASE_URL atau SUPABASE_SECRET_KEY belum diatur.");
  }

  cached = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) =>
        fetch(input, { ...init, signal: AbortSignal.timeout(10_000) }),
    },
  });

  return cached;
}
