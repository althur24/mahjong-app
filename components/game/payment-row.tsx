"use client";

import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { fmtNumber } from "@/lib/format";

export function PaymentRow({
  fromName,
  toName,
  amount,
}: {
  fromName: string;
  toName: string;
  amount: number;
}) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-white px-3 py-2.5">
      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium">{fromName}</p>
        <p className="text-xs text-muted">membayar {toName}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2 text-sm font-semibold tabular-nums">
        <span className="text-debit">−{fmtNumber(amount)}</span>
        <ArrowRight size={13} className="text-muted" />
        <span className="text-credit">+{fmtNumber(amount)}</span>
      </div>
    </div>
  );
}

export function RoundDeltaList({
  entries,
  highlightId,
}: {
  entries: { id: string; name: string; delta: number }[];
  highlightId?: string;
}) {
  return (
    <div className="space-y-1.5">
      {entries.map((entry) => (
        <div
          key={entry.id}
          className={cn(
            "flex items-center justify-between rounded-xl px-3 py-2 text-sm",
            entry.id === highlightId
              ? "bg-soft font-semibold text-primary-dark"
              : "bg-pale",
          )}
        >
          <span className="truncate">{entry.name}</span>
          <span
            className={cn(
              "tabular-nums font-semibold",
              entry.delta > 0
                ? "text-credit"
                : entry.delta < 0
                  ? "text-debit"
                  : "text-muted",
            )}
          >
            {entry.delta > 0 ? "+" : ""}
            {fmtNumber(entry.delta)}
          </span>
        </div>
      ))}
    </div>
  );
}
