import type { Game } from "./types";

export class ApiError extends Error {
  status: number;
  hint?: string;

  constructor(message: string, status: number, hint?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.hint = hint;
  }

  get fullMessage(): string {
    return this.hint ? `${this.message} ${this.hint}` : this.message;
  }
}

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

async function fail(response: Response, fallback: string): Promise<never> {
  const data = await readJson<{ error?: string; hint?: string }>(response);
  throw new ApiError(
    data?.error ?? fallback,
    response.status,
    data?.hint,
  );
}

export async function fetchGames(): Promise<{
  games: Game[];
  configured: boolean;
}> {
  const response = await fetch("/api/games", { cache: "no-store" });

  if (!response.ok) {
    await fail(response, "Gagal mengambil data game.");
  }

  const data = (await readJson<GamesResponse>(response)) ?? {};
  return { games: data.games ?? [], configured: data.configured ?? false };
}

export async function saveGame(game: Game): Promise<void> {
  const response = await fetch("/api/games", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ game }),
  });

  if (!response.ok) {
    await fail(response, "Gagal menyimpan game.");
  }
}

export async function deleteGame(gameId: string): Promise<void> {
  const response = await fetch(`/api/games/${gameId}`, { method: "DELETE" });

  if (!response.ok) {
    await fail(response, "Gagal menghapus game.");
  }
}

export type HealthResult = {
  ok: boolean;
  stage: string;
  message?: string;
  detail?: string;
};

export async function checkHealth(): Promise<HealthResult> {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    const data = (await readJson<HealthResult>(response)) ?? {
      ok: false,
      stage: "unknown",
    };
    return data;
  } catch {
    return {
      ok: false,
      stage: "offline",
      message: "Perangkat ini tidak bisa menghubungi server.",
      detail: "Periksa koneksi internet.",
    };
  }
}
