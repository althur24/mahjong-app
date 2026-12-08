import { describe, expect, it } from "vitest";
import { fromRow, parseGame, toRow } from "../game-validation";
import type { Game } from "../types";

const GAME_ID = "11111111-1111-4111-8111-111111111111";
const P1 = "22222222-2222-4222-8222-222222222222";
const P2 = "33333333-3333-4333-8333-333333333333";
const P3 = "44444444-4444-4444-8444-444444444444";
const P4 = "55555555-5555-4555-8555-555555555555";
const P5 = "66666666-6666-4666-8666-666666666666";
const ROUND_ID = "77777777-7777-4777-8777-777777777777";

const validGame: Game = {
  id: GAME_ID,
  name: "Meja Tes",
  status: "active",
  startingPoints: 1000,
  rotationPolicy: "sequential",
  discardScheme: "full",
  players: [
    { id: P1, name: "Andi" },
    { id: P2, name: "Budi" },
    { id: P3, name: "Citra" },
    { id: P4, name: "Dimas" },
    { id: P5, name: "Eka" },
  ],
  queue: [P5, P1, P2, P3, P4],
  currentPlayerIds: [P1, P2, P3, P4],
  nextPlayerIds: [P5, P1, P2, P3],
  rounds: [
    {
      id: ROUND_ID,
      number: 1,
      activePlayerIds: [P1, P2, P3, P4],
      winnerId: P1,
      winType: "self_draw",
      totalPoints: 300,
      lines: [
        { fromId: P2, toId: P1, amount: 100 },
        { fromId: P3, toId: P1, amount: 100 },
        { fromId: P4, toId: P1, amount: 100 },
      ],
      createdAt: 1_700_000_000_000,
    },
  ],
  createdAt: 1_700_000_000_000,
};

describe("parseGame", () => {
  it("menerima game yang valid", () => {
    const result = parseGame(validGame);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.game.name).toBe("Meja Tes");
    expect(result.game.rounds).toHaveLength(1);
  });

  it("menolak round yang tidak seimbang", () => {
    const tampered = structuredClone(validGame);
    tampered.rounds[0].lines[0].amount = 50;

    const result = parseGame(tampered);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.error.toLowerCase()).toContain("tidak seimbang");
  });

  it("menolak pemain asing di round", () => {
    const tampered = structuredClone(validGame);
    tampered.rounds[0].activePlayerIds = [P1, P2, P3, P5];

    const result = parseGame(tampered);
    expect(result.ok).toBe(false);
  });

  it("menolak discarder yang sama dengan pemenang", () => {
    const tampered = structuredClone(validGame);
    tampered.rounds[0] = {
      ...tampered.rounds[0],
      winType: "discard",
      discarderId: P1,
      lines: [{ fromId: P1, toId: P1, amount: 300 }],
    };

    const result = parseGame(tampered);
    expect(result.ok).toBe(false);
  });

  it("menolak nama pemain duplikat", () => {
    const tampered = structuredClone(validGame);
    tampered.players[1].name = "andi";

    const result = parseGame(tampered);
    expect(result.ok).toBe(false);
  });

  it("menolak pemain aktif kurang dari empat", () => {
    const tampered = structuredClone(validGame);
    tampered.currentPlayerIds = [P1, P2, P3];

    const result = parseGame(tampered);
    expect(result.ok).toBe(false);
  });

  it("menolak id yang bukan uuid", () => {
    const tampered = structuredClone(validGame);
    tampered.id = "game-1";

    const result = parseGame(tampered);
    expect(result.ok).toBe(false);
  });

  it("menolak input yang bukan objek", () => {
    expect(parseGame(null).ok).toBe(false);
    expect(parseGame("teks").ok).toBe(false);
    expect(parseGame(42).ok).toBe(false);
  });
});

describe("row mapping", () => {
  it("bolak-balik row tidak mengubah data penting", () => {
    const row = toRow(validGame);
    expect(row.id).toBe(validGame.id);
    expect(row.starting_points).toBe(1000);

    const restored = fromRow(row);
    expect(restored.players).toEqual(validGame.players);
    expect(restored.rounds).toEqual(validGame.rounds);
    expect(restored.nextPlayerIds).toEqual(validGame.nextPlayerIds);
    expect(restored.rotationPolicy).toBe("sequential");
  });
});
