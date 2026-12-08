import { cn } from "@/lib/cn";

export function Avatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft text-sm font-bold text-primary-dark",
        className,
      )}
    >
      {initial}
    </span>
  );
}
