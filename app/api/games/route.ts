import { type NextRequest } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import { describeConfigProblem, describeDbError } from "@/lib/supabase-errors";
import { fromRow, parseGame, toRow, type GameRow } from "@/lib/game-validation";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return Response.json({ games: [], configured: false });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("games")
      .select("id,name,status,starting_points,state,updated_at")
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("GET /api/games:", error);
      const mapped = describeDbError(error);
      return Response.json(
        { error: mapped.message, hint: mapped.hint },
        { status: mapped.status },
      );
    }

    const games = (data as GameRow[]).map((row) => fromRow(row));
    return Response.json({ games, configured: true });
  } catch (error) {
    console.error("GET /api/games:", error);
    const mapped =
      error instanceof Error && error.name === "TimeoutError"
        ? {
            status: 504,
            message: "Supabase tidak merespons (timeout).",
            hint: "Koneksi ke Supabase terlalu lama. Coba lagi sebentar.",
          }
        : {
            status: 500,
            message: "Server gagal memuat data game.",
            hint: error instanceof Error ? error.message : undefined,
          };
    return Response.json(
      { error: mapped.message, hint: mapped.hint },
      { status: mapped.status },
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    const mapped = describeConfigProblem();
    return Response.json(
      { error: mapped.message, hint: mapped.hint },
      { status: mapped.status },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const gameInput =
    typeof body === "object" && body !== null
      ? (body as { game?: unknown }).game
      : undefined;

  const parsed = parseGame(gameInput);
  if (!parsed.ok) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("games")
      .upsert({ ...toRow(parsed.game), updated_at: new Date().toISOString() });

    if (error) {
      console.error("PUT /api/games:", error);
      const mapped = describeDbError(error);
      return Response.json(
        { error: mapped.message, hint: mapped.hint },
        { status: mapped.status },
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("PUT /api/games:", error);
    return Response.json(
      {
        error: "Server gagal menyimpan game.",
        hint: error instanceof Error ? error.message : undefined,
      },
      { status: 500 },
    );
  }
}
