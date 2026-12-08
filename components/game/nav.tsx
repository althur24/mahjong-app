import Link from "next/link";
import { History, Home, LayoutDashboard, Settings, Trophy } from "lucide-react";
import { BottomNav, type NavItem } from "@/components/ui/shell";

export function HomeNav({ active }: { active: "home" | "settings" }) {
  const items: NavItem[] = [
    {
      href: "/",
      label: "Home",
      icon: <Home size={18} />,
      active: active === "home",
    },
    {
      href: "/settings",
      label: "Settings",
      icon: <Settings size={18} />,
      active: active === "settings",
    },
  ];
  return <BottomNav items={items} />;
}

export function GameNav({
  gameId,
  active,
}: {
  gameId: string;
  active: "game" | "leaderboard" | "history";
}) {
  const base = `/game/${gameId}`;
  const items: NavItem[] = [
    {
      href: base,
      label: "Game",
      icon: <LayoutDashboard size={18} />,
      active: active === "game",
    },
    {
      href: `${base}/leaderboard`,
      label: "Leaderboard",
      icon: <Trophy size={18} />,
      active: active === "leaderboard",
    },
    {
      href: `${base}/history`,
      label: "History",
      icon: <History size={18} />,
      active: active === "history",
    },
  ];
  return <BottomNav items={items} />;
}

export function TextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="text-sm font-semibold text-primary transition hover:text-primary-dark"
    >
      {children}
    </Link>
  );
}
