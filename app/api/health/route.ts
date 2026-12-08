import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json(
      {
        ok: false,
        stage: "config",
        message:
          "SUPABASE_URL / SUPABASE_SECRET_KEY belum terbaca. Tambahkan di Environment Variables lalu redeploy.",
      },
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

      return Response.json(
        {
          ok: false,
          stage: isMissingTable ? "schema" : "database",
          code: error.code,
          message: isMissingTable
            ? "Tabel 'games' belum ada. Jalankan supabase/migrations/001_games.sql di SQL Editor."
            : "Supabase menolak query ke tabel games.",
          detail: error.message,
        },
        { status: 500 },
      );
    }

    return Response.json({ ok: true, stage: "ready" });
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
