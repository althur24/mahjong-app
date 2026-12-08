"use client";

import { CheckCircle2, Circle } from "lucide-react";
import { cn } from "@/lib/cn";

export function ChoiceCard({
  title,
  description,
  selected,
  onClick,
}: {
  title: string;
  description: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition",
        selected
          ? "border-primary/40 bg-soft"
          : "border-line bg-white hover:border-primary/30",
      )}
    >
      {selected ? (
        <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-primary" />
      ) : (
        <Circle size={20} className="mt-0.5 shrink-0 text-line" />
      )}
      <span className="min-w-0">
        <span
          className={cn(
            "block text-sm font-semibold",
            selected ? "text-primary-dark" : "text-ink",
          )}
        >
          {title}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-muted">
          {description}
        </span>
      </span>
    </button>
  );
}
