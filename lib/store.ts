"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { defaultGameName } from "./format";
import { newId } from "./id";
import { calculatePayment } from "./payment";
import { rotateQueue, suggestNextPlayers } from "./rotation";
import type {
  CreateGameInput,
  Game,
  NewRoundInput,
  Round,
  Settings,
} from "./types";

export const DEFAULT_SETTINGS: Settings = {
  startingPoints: 1000,
  rotationPolicy: "sequential",
  discardScheme: "full",
};

export type ActionResult = { ok: true } | { ok: false; error: string };

type GameStore = {
  games: Game[];
  settings: Settings;
  createGame: (input: CreateGameInput) => string;
  confirmRound: (gameId: string, input: NewRoundInput) => ActionResult;
  startNextRound: (gameId: string) => void;
  setNextPlayers: (gameId: string, playerIds: string[]) => ActionResult;
  voidRound: (gameId: string, roundId: string) => ActionResult;
  endGame: (gameId: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      games: [],
      settings: DEFAULT_SETTINGS,

      createGame: (input) => {
        const players = input.playerNames.map((name) => ({
          id: newId(),
          name: name.trim(),
        }));
        const currentPlayerIds = input.firstPlayerIndexes.map(
          (index) => players[index].id,
        );
        const game: Game = {
          id: newId(),
          name: input.name.trim() || defaultGameName(),
          status: "active",
          startingPoints: input.startingPoints,
          rotationPolicy: input.rotationPolicy,
          discardScheme: input.discardScheme,
          players,
          queue: players.map((player) => player.id),
          currentPlayerIds,
          nextPlayerIds: null,
          rounds: [],
          createdAt: Date.now(),
        };
        set((state) => ({ games: [game, ...state.games] }));
        return game.id;
      },

      confirmRound: (gameId, input) => {
        const game = get().games.find((item) => item.id === gameId);
        if (!game) {
          return { ok: false, error: "Game tidak ditemukan." };
        }
        if (game.status !== "active") {
          return { ok: false, error: "Game sudah selesai." };
        }
        if (game.nextPlayerIds) {
          return {
            ok: false,
            error: "Round ini sudah dicatat. Mulai round berikutnya dulu.",
          };
        }

        const payment = calculatePayment({
          activePlayerIds: game.currentPlayerIds,
          winnerId: input.winnerId,
          winType: input.winType,
          discarderId: input.discarderId,
          totalPoints: input.totalPoints,
          discardScheme: game.discardScheme,
        });

        if (!payment.ok) {
          return payment;
        }

        const round: Round = {
          id: newId(),
          number: game.rounds.filter((item) => !item.voidedAt).length + 1,
          activePlayerIds: [...game.currentPlayerIds],
          winnerId: input.winnerId,
          winType: input.winType,
          discarderId:
            input.winType === "discard" ? input.discarderId : undefined,
          totalPoints: input.totalPoints,
          lines: payment.lines,
          createdAt: Date.now(),
        };

        const queue = rotateQueue(game.queue, game.currentPlayerIds);
        const nextPlayerIds = suggestNextPlayers({
          policy: game.rotationPolicy,
          queue: game.queue,
          activeIds: game.currentPlayerIds,
          winnerId: input.winnerId,
        });

        set((state) => ({
          games: state.games.map((item) =>
            item.id === gameId
              ? {
                  ...item,
                  rounds: [...item.rounds, round],
                  queue,
                  nextPlayerIds,
                }
              : item,
          ),
        }));

        return { ok: true };
      },

      startNextRound: (gameId) => {
        set((state) => ({
          games: state.games.map((item) =>
            item.id === gameId && item.nextPlayerIds
              ? {
                  ...item,
                  currentPlayerIds: item.nextPlayerIds,
                  nextPlayerIds: null,
                }
              : item,
          ),
        }));
      },

      setNextPlayers: (gameId, playerIds) => {
        const game = get().games.find((item) => item.id === gameId);
        if (!game) {
          return { ok: false, error: "Game tidak ditemukan." };
        }
        if (!game.nextPlayerIds) {
          return { ok: false, error: "Round berikutnya belum siap." };
        }

        const unique = new Set(playerIds);
        if (playerIds.length !== 4 || unique.size !== 4) {
          return { ok: false, error: "Pilih tepat 4 pemain." };
        }
        if (
          playerIds.some(
            (id) => !game.players.some((player) => player.id === id),
          )
        ) {
          return { ok: false, error: "Ada pemain yang tidak valid." };
        }

        const queue = [
          ...playerIds,
          ...game.queue.filter((id) => !unique.has(id)),
        ];

        set((state) => ({
          games: state.games.map((item) =>
            item.id === gameId
              ? { ...item, nextPlayerIds: playerIds, queue }
              : item,
          ),
        }));

        return { ok: true };
      },

      voidRound: (gameId, roundId) => {
        const game = get().games.find((item) => item.id === gameId);
        if (!game) {
          return { ok: false, error: "Game tidak ditemukan." };
        }

        const lastRound = game.rounds[game.rounds.length - 1];
        if (!lastRound || lastRound.id !== roundId) {
          return {
            ok: false,
            error: "Hanya round terakhir yang dapat dibatalkan.",
          };
        }
        if (lastRound.voidedAt) {
          return { ok: false, error: "Round ini sudah dibatalkan." };
        }
        if (!game.nextPlayerIds) {
          return {
            ok: false,
            error: "Round berikutnya sudah berjalan, tidak bisa dibatalkan.",
          };
        }

        const activeSet = new Set(lastRound.activePlayerIds);
        const queue = [
          ...lastRound.activePlayerIds,
          ...game.queue.filter((id) => !activeSet.has(id)),
        ];

        set((state) => ({
          games: state.games.map((item) =>
            item.id === gameId
              ? {
                  ...item,
                  rounds: item.rounds.map((round) =>
                    round.id === roundId
                      ? { ...round, voidedAt: Date.now() }
                      : round,
                  ),
                  currentPlayerIds: lastRound.activePlayerIds,
                  nextPlayerIds: null,
                  queue,
                }
              : item,
          ),
        }));

        return { ok: true };
      },

      endGame: (gameId) => {
        set((state) => ({
          games: state.games.map((item) =>
            item.id === gameId
              ? {
                  ...item,
                  status: "completed",
                  endedAt: Date.now(),
                  nextPlayerIds: null,
                }
              : item,
          ),
        }));
      },

      updateSettings: (patch) => {
        set((state) => ({ settings: { ...state.settings, ...patch } }));
      },

      resetAll: () => {
        set({ games: [], settings: DEFAULT_SETTINGS });
      },
    }),
    {
      name: "mahjong-score-tracker",
      version: 1,
    },
  ),
);
