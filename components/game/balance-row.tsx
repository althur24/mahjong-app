import { cn } from "@/lib/cn";
import { fmtNumber, signedNumber } from "@/lib/format";
import { Avatar } from "@/components/ui/avatar";

export function BalanceRow({
  rank,
  name,
  net,
  balance,
  highlight = false,
  compact = false,
}: {
  rank?: number;
  name: string;
  net: number;
  balance: number;
  highlight?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl px-3 py-2.5",
        highlight ? "bg-soft" : "border border-line bg-white",
      )}
    >
      {typeof rank === "number" ? (
        <span
          className={cn(
            "w-5 shrink-0 text-center text-sm font-semibold tabular-nums",
            highlight ? "text-primary-dark" : "text-muted",
          )}
        >
          {rank}
        </span>
      ) : null}
      <Avatar name={name} className={compact ? "h-8 w-8" : undefined} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{name}</p>
        {!compact ? (
          <p className="text-xs tabular-nums text-muted">
            Saldo {fmtNumber(balance)}
          </p>
        ) : null}
      </div>
      <span
        className={cn(
          "shrink-0 text-sm font-semibold tabular-nums",
          net > 0 ? "text-credit" : net < 0 ? "text-debit" : "text-muted",
        )}
      >
        {signedNumber(net)}
      </span>
    </div>
  );
}
