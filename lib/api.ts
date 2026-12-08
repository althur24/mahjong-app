import type { Game } from "./types";

export type SyncState = "idle" | "saving" | "saved" | "error" | "offline";

type GamesResponse = {
  games?: Game[];
  configured?: boolean;
  error?: string;
};

async function readJson<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchGames(): Promise<{
  games: Game[];
  configured: boolean;
}> {
  const response = await fetch("/api/games", { cache: "no-store" });
  const data = await readJson<GamesResponse>(response);

  if (!response.ok) {
    throw new Error(data?.error ?? "Gagal mengambil data game.");
  }

  return { games: data?.games ?? [], configured: data?.configured ?? false };
}

export async function saveGame(game: Game): Promise<void> {
  const response = await fetch("/api/games", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ game }),
  });

  if (!response.ok) {
    const data = await readJson<{ error?: string }>(response);
    throw new Error(data?.error ?? "Gagal menyimpan game.");
  }
}

export async function deleteGame(gameId: string): Promise<void> {
  const response = await fetch(`/api/games/${gameId}`, { method: "DELETE" });

  if (!response.ok) {
    const data = await readJson<{ error?: string }>(response);
    throw new Error(data?.error ?? "Gagal menghapus game.");
  }
}
