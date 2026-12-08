import { describe, expect, it } from "vitest";
import { getBalances, getLeaderboard, getRoundDeltas } from "../ledger";
import type { Game, Round } from "../types";

const round: Round = {
  id: "r1",
  number: 1,
  activePlayerIds: ["a", "b", "c", "d"],
  winnerId: "a",
  winType: "self_draw",
  totalPoints: 288,
  lines: [
    { fromId: "b", toId: "a", amount: 96 },
    { fromId: "c", toId: "a", amount: 96 },
    { fromId: "d", toId: "a", amount: 96 },
  ],
  createdAt: 1,
};

const game: Game = {
  id: "g1",
  name: "Test",
  status: "active",
  startingPoints: 1000,
  rotationPolicy: "sequential",
  discardScheme: "full",
  players: [
    { id: "a", name: "Andi" },
    { id: "b", name: "Budi" },
    { id: "c", name: "Citra" },
    { id: "d", name: "Dimas" },
    { id: "e", name: "Eka" },
  ],
  queue: ["a", "b", "c", "d", "e"],
  currentPlayerIds: ["a", "b", "c", "d"],
  nextPlayerIds: null,
  rounds: [round],
  createdAt: 1,
};

describe("balances", () => {
  it("updates balances from the ledger", () => {
    const balances = getBalances(game);
    const byId = Object.fromEntries(
      balances.map((entry) => [entry.player.id, entry]),
    );

    expect(byId.a.net).toBe(288);
    expect(byId.a.balance).toBe(1288);
    expect(byId.b.net).toBe(-96);
    expect(byId.e.net).toBe(0);
    expect(byId.e.balance).toBe(1000);
  });

  it("ignores voided rounds", () => {
    const voided = { ...game, rounds: [{ ...round, voidedAt: 2 }] };
    const balances = getBalances(voided);
    expect(balances.every((entry) => entry.net === 0)).toBe(true);
  });

  it("ranks players by net points", () => {
    const leaderboard = getLeaderboard(game);
    expect(leaderboard[0].player.id).toBe("a");
    expect(leaderboard[leaderboard.length - 1].net).toBe(-96);
  });

  it("computes per-round deltas", () => {
    expect(getRoundDeltas(round)).toEqual({
      a: 288,
      b: -96,
      c: -96,
      d: -96,
    });
  });
});
