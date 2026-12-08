import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function AppShell({
  children,
  nav,
}: {
  children: ReactNode;
  nav?: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <main className="flex-1 px-4 pb-28 pt-5">{children}</main>
      {nav}
    </div>
  );
}

export type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
};

export function BottomNav({ items }: { items: NavItem[] }) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-md -translate-x-1/2 border-t border-line bg-white/95 backdrop-blur">
      <div className="flex px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-1.5">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[11px] font-medium",
              item.active ? "text-primary" : "text-muted",
            )}
          >
            <span
              className={cn(
                "flex h-8 w-12 items-center justify-center rounded-full transition",
                item.active && "bg-soft",
              )}
            >
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
