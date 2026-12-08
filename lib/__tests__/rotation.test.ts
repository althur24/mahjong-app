import { describe, expect, it } from "vitest";
import { rotateQueue, suggestNextPlayers } from "../rotation";

const six = ["a", "b", "c", "d", "e", "f"];
const active = ["a", "b", "c", "d"];

describe("rotateQueue", () => {
  it("moves active players to the end", () => {
    expect(rotateQueue(six, active)).toEqual(["e", "f", "a", "b", "c", "d"]);
  });
});

describe("sequential rotation", () => {
  it("brings waiting players in for the next round", () => {
    expect(
      suggestNextPlayers({
        policy: "sequential",
        queue: six,
        activeIds: active,
        winnerId: "a",
      }),
    ).toEqual(["e", "f", "a", "b"]);
  });

  it("keeps the same four players when there is nobody waiting", () => {
    const four = ["a", "b", "c", "d"];
    expect(
      suggestNextPlayers({
        policy: "sequential",
        queue: four,
        activeIds: four,
        winnerId: "a",
      }),
    ).toEqual(["a", "b", "c", "d"]);
  });
});

describe("winner out rotation", () => {
  it("replaces the winner with the first waiting player", () => {
    expect(
      suggestNextPlayers({
        policy: "winner_out",
        queue: six,
        activeIds: active,
        winnerId: "b",
      }),
    ).toEqual(["e", "a", "c", "d"]);
  });

  it("keeps the same four when nobody is waiting", () => {
    const four = ["a", "b", "c", "d"];
    expect(
      suggestNextPlayers({
        policy: "winner_out",
        queue: four,
        activeIds: four,
        winnerId: "b",
      }),
    ).toEqual(four);
  });
});

describe("manual rotation", () => {
  it("keeps the current players sebagai titik awal", () => {
    expect(
      suggestNextPlayers({
        policy: "manual",
        queue: six,
        activeIds: active,
        winnerId: "a",
      }),
    ).toEqual(active);
  });

  it("tidak memakai waiting player secara otomatis", () => {
    const suggestion = suggestNextPlayers({
      policy: "manual",
      queue: six,
      activeIds: active,
      winnerId: "a",
    });
    expect(suggestion).not.toContain("e");
    expect(suggestion).not.toContain("f");
  });

  it("tetap menghormati urutan pemain aktif yang dikirim", () => {
    const reordered = ["d", "c", "b", "a"];
    expect(
      suggestNextPlayers({
        policy: "manual",
        queue: six,
        activeIds: reordered,
        winnerId: "d",
      }),
    ).toEqual(reordered);
  });
});
