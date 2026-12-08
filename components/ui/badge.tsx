import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "live" | "completed" | "waiting" | "warning" | "neutral";

const tones: Record<Tone, string> = {
  live: "bg-soft text-primary-dark",
  completed: "bg-pale text-muted",
  waiting: "border border-line bg-white text-muted",
  warning: "bg-[#fbf3e6] text-warn",
  neutral: "bg-pale text-muted",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
