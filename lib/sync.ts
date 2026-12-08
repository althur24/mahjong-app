"use client";

import { fetchGames, saveGame } from "./api";
import { useGameStore } from "./store";
import type { Game } from "./types";

const SAVE_DELAY_MS = 500;

const savedHashes = new Map<string, string>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

let initPromise: Promise<void> | null = null;
let initDone = false;
let subscribed = false;
let pendingSaves = 0;

function hashGame(game: Game): string {
  return JSON.stringify(game);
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

async function persist(game: Game): Promise<void> {
  beginSave();
  try {
    await saveGame(game);
    savedHashes.set(game.id, hashGame(game));
    finishSave(true);
  } catch (error) {
    finishSave(
      false,
      error instanceof Error ? error.message : "Gagal menyimpan ke server.",
    );
  }
}

function scheduleSave(game: Game): void {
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

    for (const id of savedHashes.keys()) {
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
    remote = result.games;
    configured = result.configured;
  } catch (error) {
    // Biarkan initDone tetap false agar dicoba lagi pada navigasi berikutnya.
    store.setSyncStatus(
      "error",
      error instanceof Error ? error.message : "Gagal memuat data server.",
    );
    return;
  }

  store.setDbConfigured(configured);

  if (!configured) {
    initDone = true;
    return;
  }

  const localGames = useGameStore.getState().games;
  const remoteIds = new Set(remote.map((game) => game.id));
  const localOnly = localGames.filter((game) => !remoteIds.has(game.id));

  for (const game of localOnly) {
    try {
      await saveGame(game);
      savedHashes.set(game.id, hashGame(game));
    } catch {
      // Game lokal tetap bisa dipakai; akan dicoba lagi lewat retry.
    }
  }

  const merged = [...remote, ...localOnly].sort(
    (a, b) => b.createdAt - a.createdAt,
  );

  useGameStore.getState().replaceGames(merged);
  for (const game of merged) {
    savedHashes.set(game.id, hashGame(game));
  }

  store.setSyncStatus("saved", null);
  initDone = true;
  watchStore();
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
  savedHashes.delete(gameId);
  const timer = timers.get(gameId);
  if (timer) {
    clearTimeout(timer);
    timers.delete(gameId);
  }
}

export function retryPendingSaves(): void {
  void initSync();
  const games = useGameStore.getState().games;
  for (const game of games) {
    if (savedHashes.get(game.id) === hashGame(game)) continue;
    void persist(game);
  }
}