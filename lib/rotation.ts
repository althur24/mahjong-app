import type { RotationPolicy } from "./types";

export function rotateQueue(queue: string[], activeIds: string[]): string[] {
  const active = new Set(activeIds);
  return [
    ...queue.filter((id) => !active.has(id)),
    ...queue.filter((id) => active.has(id)),
  ];
}

export function suggestNextPlayers(params: {
  policy: RotationPolicy;
  queue: string[];
  activeIds: string[];
  winnerId: string;
}): string[] {
  const { policy, queue, activeIds, winnerId } = params;

  if (policy === "manual") {
    return [...activeIds];
  }

  const rotated = rotateQueue(queue, activeIds);

  if (policy === "winner_out") {
    const waiting = rotated.filter((id) => !activeIds.includes(id));
    if (waiting.length === 0) {
      return [...activeIds];
    }
    const kept = activeIds.filter((id) => id !== winnerId);
    return [waiting[0], ...kept];
  }

  return rotated.slice(0, 4);
}
