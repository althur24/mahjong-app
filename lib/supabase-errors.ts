type SupabaseErrorLike = {
  message?: string;
  code?: string;
  details?: string;
  hint?: string;
};

export type MappedDbError = {
  message: string;
  hint?: string;
  status: number;
};

export function describeDbError(error: SupabaseErrorLike): MappedDbError {
  const raw = `${error.message ?? ""} ${error.details ?? ""} ${
    error.code ?? ""
  }`.trim();
  const lower = raw.toLowerCase();

  if (
    lower.includes("invalid api key") ||
    lower.includes("invalid jwt") ||
    lower.includes("jwt") ||
    error.code === "401" ||
    error.code === "PGRST301"
  ) {
    return {
      status: 500,
      message: "Secret key Supabase ditolak.",
      hint: "Periksa SUPABASE_SECRET_KEY di Vercel. Pastikan memakai key yang lengkap dan belum di-rotate.",
    };
  }

  if (
    lower.includes("could not find the table") ||
    lower.includes("does not exist") ||
    error.code === "42P01" ||
    error.code === "PGRST205"
  ) {
    return {
      status: 500,
      message: "Tabel 'games' belum ada di database.",
      hint: "Jalankan supabase/migrations/001_games.sql di Supabase → SQL Editor, lalu redeploy.",
    };
  }

  if (
    lower.includes("fetch failed") ||
    lower.includes("enotfound") ||
    lower.includes("getaddrinfo") ||
    lower.includes("network")
  ) {
    return {
      status: 502,
      message: "Tidak bisa menghubungi Supabase.",
      hint: "Periksa SUPABASE_URL (harus https://<project>.supabase.co) dan pastikan proyek tidak sedang paused.",
    };
  }

  if (lower.includes("permission denied")) {
    return {
      status: 500,
      message: "Server tidak punya izin ke tabel 'games'.",
      hint: "Ini terjadi bila yang dipakai bukan secret key, atau grant tabel belum ada. Jalankan supabase/migrations/002_grants.sql lalu pastikan SUPABASE_SECRET_KEY = sb_secret_...",
    };
  }

  if (lower.includes("row-level security") || error.code === "42501") {
    return {
      status: 500,
      message: "Akses database ditolak (RLS).",
      hint: "Pastikan server memakai SUPABASE_SECRET_KEY (sb_secret_...), bukan publishable key.",
    };
  }

  return {
    status: 500,
    message: "Database Supabase mengembalikan error.",
    hint: raw || undefined,
  };
}
