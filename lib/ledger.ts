import type { Game, GamePlayer, Round } from "./types";

export type PlayerBalance = {
  player: GamePlayer;
  balance: number;
  net: number;
};

export function getBalances(game: Game): PlayerBalance[] {
  const balances = new Map<string, number>(
    game.players.map((player) => [player.id, 0]),
  );

  for (const round of game.rounds) {
    if (round.voidedAt) continue;
    for (const line of round.lines) {
      balances.set(line.toId, (balances.get(line.toId) ?? 0) + line.amount);
      balances.set(
        line.fromId,
        (balances.get(line.fromId) ?? 0) - line.amount,
      );
    }
  }

  return game.players.map((player) => {
    const net = balances.get(player.id) ?? 0;
    return { player, net, balance: game.startingPoints + net };
  });
}

export function getLeaderboard(game: Game): PlayerBalance[] {
  return [...getBalances(game)].sort(
    (a, b) => b.net - a.net || a.player.name.localeCompare(b.player.name),
  );
}

export function getRoundDeltas(round: Round): Record<string, number> {
  const deltas: Record<string, number> = {};
  for (const id of round.activePlayerIds) {
    deltas[id] = 0;
  }
  for (const line of round.lines) {
    deltas[line.fromId] = (deltas[line.fromId] ?? 0) - line.amount;
    deltas[line.toId] = (deltas[line.toId] ?? 0) + line.amount;
  }
  return deltas;
}
