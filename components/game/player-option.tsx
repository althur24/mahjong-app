"use client";

import { CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";

export function PlayerOption({
  name,
  selected,
  onClick,
  disabled = false,
}: {
  name: string;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
      className={cn(
        "flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-sm font-medium transition",
        selected
          ? "border-primary/40 bg-soft text-primary-dark"
          : "border-line bg-white text-ink hover:border-primary/30",
        disabled && "opacity-40",
      )}
    >
      <span className="truncate">{name}</span>
      {selected ? <CheckCircle2 size={17} className="shrink-0 text-primary" /> : null}
    </button>
  );
}

export function PlayerChips({
  names,
  tone = "soft",
}: {
  names: string[];
  tone?: "soft" | "dark";
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {names.map((name) => (
        <span
          key={name}
          className={cn(
            "rounded-full px-2.5 py-1 text-xs font-medium",
            tone === "dark"
              ? "bg-white/15 text-white"
              : "bg-pale text-ink",
          )}
        >
          {name}
        </span>
      ))}
    </div>
  );
}
