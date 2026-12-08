"use client";

import { cn } from "@/lib/cn";

type Option<T extends string> = {
  value: T;
  label: string;
  hint?: string;
};

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  columns = 2,
}: {
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  columns?: 2 | 3;
}) {
  return (
    <div
      className={cn(
        "grid gap-2",
        columns === 3 ? "grid-cols-3" : "grid-cols-2",
      )}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={selected}
            className={cn(
              "rounded-xl border px-3 py-3 text-sm font-semibold transition",
              selected
                ? "border-primary bg-soft text-primary-dark"
                : "border-line bg-white text-muted hover:border-primary/40 hover:text-ink",
            )}
          >
            {option.label}
            {option.hint ? (
              <span className="mt-0.5 block text-xs font-normal text-muted">
                {option.hint}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
