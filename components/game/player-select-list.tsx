"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/cn";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { GamePlayer } from "@/lib/types";

export function PlayerSelectList({
  players,
  selectedIds,
  onToggle,
  max = 4,
  showWaiting = false,
}: {
  players: GamePlayer[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  max?: number;
  showWaiting?: boolean;
}) {
  return (
    <ul className="space-y-1.5">
      {players.map((player) => {
        const selected = selectedIds.includes(player.id);
        const disabled = !selected && selectedIds.length >= max;
        return (
          <li key={player.id}>
            <button
              type="button"
              onClick={() => onToggle(player.id)}
              disabled={disabled}
              aria-pressed={selected}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition",
                selected
                  ? "border-primary/40 bg-soft"
                  : "border-line bg-white hover:border-primary/30",
                disabled && "opacity-45",
              )}
            >
              {selected ? (
                <CheckCircle2 size={20} className="shrink-0 text-primary" />
              ) : (
                <Circle size={20} className="shrink-0 text-line" />
              )}
              <Avatar name={player.name} className="h-8 w-8" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium">
                {player.name}
              </span>
              {showWaiting && !selected ? (
                <Badge tone="waiting">Waiting</Badge>
              ) : null}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
