import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  if (!UUID_RE.test(id)) {
    return Response.json({ error: "ID game tidak valid." }, { status: 400 });
  }
  if (!isSupabaseConfigured()) {
    return Response.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 },
    );
  }

  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase.from("games").delete().eq("id", id);

    if (error) {
      console.error("DELETE /api/games:", error.message);
      return Response.json(
        { error: "Gagal menghapus game." },
        { status: 500 },
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/games:", error);
    return Response.json({ error: "Gagal menghapus game." }, { status: 500 });
  }
}
