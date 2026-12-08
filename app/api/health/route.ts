import {
  configIssue,
  getSupabaseAdmin,
  getSupabaseConfig,
  isSupabaseConfigured,
} from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json(
      {
        ok: false,
        stage: "config",
        message: configIssue() ?? "Database belum dikonfigurasi.",
      },
      { status: 503 },
    );
  }

  const issue = configIssue();
  if (issue) {
    return Response.json(
      { ok: false, stage: "config", message: issue },
      { status: 503 },
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    // Query ringan biasa (bukan head:true) agar error PostgREST terbaca.
    const { error } = await supabase.from("games").select("id").limit(1);

    if (error) {
      const isMissingTable =
        error.code === "42P01" ||
        error.code === "PGRST205" ||
        `${error.message}`.toLowerCase().includes("could not find the table");

      const denied = `${error.message}`
        .toLowerCase()
        .includes("permission denied");

      return Response.json(
        {
          ok: false,
          stage: isMissingTable ? "schema" : denied ? "permission" : "database",
          keyKind: getSupabaseConfig().keyKind,
          code: error.code,
          message: isMissingTable
            ? "Tabel 'games' belum ada. Jalankan supabase/migrations/001_games.sql di SQL Editor."
            : denied
              ? "Server tidak punya izin ke tabel 'games'."
              : "Supabase menolak query ke tabel games.",
          detail: denied
            ? `Jenis key terpasang: ${getSupabaseConfig().keyKind}. Jalankan supabase/migrations/002_grants.sql dan pastikan SUPABASE_SECRET_KEY memakai sb_secret_....`
            : error.message,
        },
        { status: 500 },
      );
    }

    return Response.json({
      ok: true,
      stage: "ready",
      keyKind: getSupabaseConfig().keyKind,
    });
  } catch (error) {
    const timedOut =
      error instanceof Error && error.name === "TimeoutError";

    return Response.json(
      {
        ok: false,
        stage: timedOut ? "timeout" : "network",
        message: timedOut
          ? "Supabase tidak merespons. Proyek mungkin sedang paused."
          : "Tidak bisa menghubungi Supabase. Periksa SUPABASE_URL.",
        detail: error instanceof Error ? error.message : undefined,
      },
      { status: 502 },
    );
  }
}
