import { type NextRequest } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import { fromRow, parseGame, toRow, type GameRow } from "@/lib/game-validation";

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
      console.error("GET /api/games:", error.message);
      return Response.json(
        { error: "Gagal mengambil data game." },
        { status: 500 },
      );
    }

    const games = (data as GameRow[]).map((row) => fromRow(row));
    return Response.json({ games, configured: true });
  } catch (error) {
    console.error("GET /api/games:", error);
    return Response.json(
      { error: "Gagal mengambil data game." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return Response.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 },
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
      console.error("PUT /api/games:", error.message);
      return Response.json(
        { error: "Gagal menyimpan game." },
        { status: 500 },
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("PUT /api/games:", error);
    return Response.json({ error: "Gagal menyimpan game." }, { status: 500 });
  }
}
