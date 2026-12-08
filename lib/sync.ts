"use client";

import {
  ApiError,
  checkHealth,
  deleteGame,
  fetchGames,
  saveGame,
} from "./api";
import { useGameStore } from "./store";
import type { Game } from "./types";

const SAVE_DELAY_MS = 500;
const RETRY_DELAY_MS = 15_000;

const savedHashes = new Map<string, string>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const tombstones = new Set<string>();

let initPromise: Promise<void> | null = null;
let initDone = false;
let subscribed = false;
let pendingSaves = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;

function hashGame(game: Game): string {
  return JSON.stringify(game);
}

function handleUnauthorized(): void {
  if (typeof window === "undefined") return;
  if (window.location.pathname.startsWith("/login")) return;
  // Reload penuh: sesi habis, jadi seluruh state klien tidak boleh dipakai lagi.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(
    `/login?next=${encodeURIComponent(
      window.location.pathname + window.location.search,
    )}`,
  );
}

function describeFailure(error: unknown): string {
  if (error instanceof ApiError) {
    return error.fullMessage;
  }
  if (error instanceof TypeError) {
    return "Tidak bisa menghubungi server. Periksa koneksi internet.";
  }
  return error instanceof Error
    ? error.message
    : "Terjadi kesalahan yang tidak diketahui.";
}

function beginSave(): void {
  pendingSaves += 1;
  useGameStore.getState().setSyncStatus("saving", null);
}

function finishSave(succeeded: boolean, error?: string): void {
  pendingSaves = Math.max(0, pendingSaves - 1);
  const store = useGameStore.getState();
  if (!succeeded) {
    store.setSyncStatus("error", error ?? "Gagal menyimpan ke server.");
    return;
  }
  if (pendingSaves === 0) {
    store.setSyncStatus("saved", null);
  }
}

function scheduleRetry(): void {
  if (retryTimer) return;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    retryPending();
  }, RETRY_DELAY_MS);
}

async function persist(game: Game): Promise<void> {
  if (tombstones.has(game.id)) {
    savedHashes.delete(game.id);
    return;
  }

  const snapshot = hashGame(game);
  beginSave();

  try {
    await saveGame(game);
    if (tombstones.has(game.id)) {
      // Game dihapus saat penyimpanan berjalan: hapus lagi agar tidak hidup.
      await deleteGame(game.id).catch(() => undefined);
      savedHashes.delete(game.id);
    } else {
      savedHashes.set(game.id, snapshot);
    }
    finishSave(true);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      handleUnauthorized();
    }
    finishSave(false, describeFailure(error));
    scheduleRetry();
  }
}

function scheduleSave(game: Game): void {
  if (tombstones.has(game.id)) return;

  const existing = timers.get(game.id);
  if (existing) clearTimeout(existing);

  const timer = setTimeout(() => {
    timers.delete(game.id);
    void persist(game);
  }, SAVE_DELAY_MS);

  timers.set(game.id, timer);
}

function watchStore(): void {
  if (subscribed) return;
  subscribed = true;

  useGameStore.subscribe((state, previous) => {
    if (state.games === previous.games) return;
    const known = new Set(state.games.map((game) => game.id));

    for (const game of state.games) {
      if (savedHashes.get(game.id) === hashGame(game)) continue;
      scheduleSave(game);
    }

    for (const id of [...savedHashes.keys()]) {
      if (!known.has(id)) savedHashes.delete(id);
    }
  });
}

async function runInit(): Promise<void> {
  const store = useGameStore.getState();

  let remote: Game[] = [];
  let configured = false;

  try {
    const result = await fetchGames();
    remote = result.games.filter((game) => !tombstones.has(game.id));
    configured = result.configured;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      handleUnauthorized();
    }
    store.setSyncStatus("error", describeFailure(error));
    scheduleRetry();
    return;
  }

  store.setDbConfigured(configured);

  if (!configured) {
    initDone = true;
    watchStore();
    return;
  }

  const localGames = useGameStore.getState().games.filter(
    (game) => !tombstones.has(game.id),
  );
  const remoteIds = new Set(remote.map((game) => game.id));
  const localOnly = localGames.filter((game) => !remoteIds.has(game.id));

  let uploadFailed = false;
  for (const game of localOnly) {
    try {
      await saveGame(game);
      savedHashes.set(game.id, hashGame(game));
    } catch {
      uploadFailed = true;
    }
  }

  const merged = [...remote, ...localOnly].sort(
    (a, b) => b.createdAt - a.createdAt,
  );

  useGameStore.getState().replaceGames(merged);
  for (const game of merged) {
    savedHashes.set(game.id, hashGame(game));
  }

  if (uploadFailed) {
    store.setSyncStatus("error", "Sebagian data gagal diunggah.");
  } else {
    store.setSyncStatus("saved", null);
  }

  initDone = true;
  watchStore();
}

export async function checkConnection(): Promise<{
  ok: boolean;
  message?: string;
}> {
  const result = await checkHealth();
  const store = useGameStore.getState();

  if (result.ok) {
    store.setDbConfigured(true);
    await initSync();
    return { ok: true };
  }

  if (result.stage === "config") {
    store.setDbConfigured(false);
  }

  const message = [result.message, result.detail]
    .filter(Boolean)
    .join(" ");
  store.setSyncStatus("error", message || "Database belum siap.");
  return { ok: false, message: message || "Database belum siap." };
}

export async function initSync(): Promise<void> {
  if (initDone) return;
  if (initPromise) return initPromise;

  initPromise = runInit().finally(() => {
    initPromise = null;
  });

  return initPromise;
}

export function forgetSavedGame(gameId: string): void {
  tombstones.add(gameId);
  savedHashes.delete(gameId);

  const timer = timers.get(gameId);
  if (timer) {
    clearTimeout(timer);
    timers.delete(gameId);
  }
}

export function reviveGame(game: Game): void {
  tombstones.delete(game.id);
  scheduleSave(game);
}

export function retryPending(): void {
  void initSync();
  const games = useGameStore.getState().games;
  for (const game of games) {
    if (tombstones.has(game.id)) continue;
    if (savedHashes.get(game.id) === hashGame(game)) continue;
    void persist(game);
  }
}