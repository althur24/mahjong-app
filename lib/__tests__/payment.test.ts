import { describe, expect, it } from "vitest";
import { calculatePayment } from "../payment";

const active = ["a", "b", "c", "d"];

describe("self draw", () => {
  it("splits the total equally between three opponents", () => {
    const result = calculatePayment({
      activePlayerIds: active,
      winnerId: "a",
      winType: "self_draw",
      totalPoints: 288,
      discardScheme: "full",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.lines).toHaveLength(3);
    expect(result.lines.map((line) => line.amount)).toEqual([96, 96, 96]);
    expect(result.lines.every((line) => line.toId === "a")).toBe(true);
    expect(result.winnerTotal).toBe(288);
    expect(result.balanced).toBe(true);
  });

  it("distributes the rounding remainder to the first payers", () => {
    const result = calculatePayment({
      activePlayerIds: active,
      winnerId: "b",
      winType: "self_draw",
      totalPoints: 100,
      discardScheme: "full",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.lines.map((line) => line.amount)).toEqual([34, 33, 33]);
    expect(result.totalDebits).toBe(100);
    expect(result.totalCredits).toBe(100);
    expect(result.balanced).toBe(true);
  });
});

describe("discard", () => {
  it("makes the discarder pay everything in full mode", () => {
    const result = calculatePayment({
      activePlayerIds: active,
      winnerId: "a",
      winType: "discard",
      discarderId: "b",
      totalPoints: 384,
      discardScheme: "full",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.lines).toEqual([
      { fromId: "b", toId: "a", amount: 384 },
    ]);
    expect(result.balanced).toBe(true);
  });

  it("splits half and quarter shares in half mode", () => {
    const result = calculatePayment({
      activePlayerIds: active,
      winnerId: "a",
      winType: "discard",
      discarderId: "b",
      totalPoints: 384,
      discardScheme: "half",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.lines).toHaveLength(3);
    const amounts = Object.fromEntries(
      result.lines.map((line) => [line.fromId, line.amount]),
    );
    expect(amounts).toEqual({ b: 192, c: 96, d: 96 });
    expect(result.totalDebits).toBe(384);
    expect(result.balanced).toBe(true);
  });

  it("keeps odd totals balanced in half mode", () => {
    const result = calculatePayment({
      activePlayerIds: active,
      winnerId: "a",
      winType: "discard",
      discarderId: "b",
      totalPoints: 385,
      discardScheme: "half",
    });

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.totalDebits).toBe(385);
    expect(result.totalCredits).toBe(385);
    expect(result.balanced).toBe(true);
  });
});

describe("validation", () => {
  it("rejects a winner outside the active players", () => {
    const result = calculatePayment({
      activePlayerIds: active,
      winnerId: "x",
      winType: "self_draw",
      totalPoints: 100,
      discardScheme: "full",
    });

    expect(result.ok).toBe(false);
  });

  it("rejects a discard without a discarder", () => {
    const result = calculatePayment({
      activePlayerIds: active,
      winnerId: "a",
      winType: "discard",
      totalPoints: 100,
      discardScheme: "full",
    });

    expect(result.ok).toBe(false);
  });

  it("rejects a discarder equal to the winner", () => {
    const result = calculatePayment({
      activePlayerIds: active,
      winnerId: "a",
      winType: "discard",
      discarderId: "a",
      totalPoints: 100,
      discardScheme: "full",
    });

    expect(result.ok).toBe(false);
  });

  it("rejects zero or fractional points", () => {
    for (const totalPoints of [0, -5, 1.5]) {
      const result = calculatePayment({
        activePlayerIds: active,
        winnerId: "a",
        winType: "self_draw",
        totalPoints,
        discardScheme: "full",
      });
      expect(result.ok).toBe(false);
    }
  });

  it("rejects rounds that do not have exactly four active players", () => {
    const result = calculatePayment({
      activePlayerIds: ["a", "b", "c"],
      winnerId: "a",
      winType: "self_draw",
      totalPoints: 100,
      discardScheme: "full",
    });

    expect(result.ok).toBe(false);
  });
});
