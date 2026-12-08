"use client";

import Link from "next/link";
import { ChevronRight, Plus, Users } from "lucide-react";
import { HomeNav } from "@/components/game/nav";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { AppShell } from "@/components/ui/shell";
import { formatDate } from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import { getLeaderboard } from "@/lib/ledger";
import { useGameStore } from "@/lib/store";

export default function HomePage() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <AppShell nav={<HomeNav active="home" />}>
        <div className="h-6 w-32 animate-pulse rounded bg-line" />
        <div className="mt-3 h-14 w-full animate-pulse rounded-xl bg-line" />
        <div className="mt-6 h-24 w-full animate-pulse rounded-2xl bg-line" />
      </AppShell>
    );
  }
  return <HomeContent />;
}

function HomeContent() {
  const games = useGameStore((state) => state.games);
  const activeGames = games.filter((game) => game.status === "active");
  const completedGames = games.filter((game) => game.status === "completed");

  const hour = new Date().getHours();
  const greeting =
    hour < 11 ? "Selamat pagi" : hour < 15 ? "Selamat siang" : hour < 19 ? "Selamat sore" : "Selamat malam";

  return (
    <AppShell nav={<HomeNav active="home" />}>
      <header className="mb-6">
        <p className="text-sm text-muted">{greeting}</p>
        <h1 className="text-2xl font-bold tracking-tight">Mahjong Score</h1>
      </header>

      <Link
        href="/game/new"
        className={buttonClasses({ size: "lg", className: "w-full" })}
      >
        <Plus size={19} />
        Create New Game
      </Link>

      {games.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<Users size={22} />}
            title="Belum ada game"
            description="Buat game baru, masukkan siapa saja yang main, lalu catat hasil tiap round."
            action={
              <Link
                href="/game/new"
                className={buttonClasses({ size: "sm" })}
              >
                Mulai Game Pertama
              </Link>
            }
          />
        </div>
      ) : null}

      {activeGames.length > 0 ? (
        <section className="mt-7">
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Game Aktif
          </h2>
          <div className="space-y-2.5">
            {activeGames.map((game) => {
              const played = game.rounds.filter((round) => !round.voidedAt).length;
              return (
                <Link
                  key={game.id}
                  href={`/game/${game.id}`}
                  className="block rounded-2xl border border-line bg-white p-4 transition hover:border-primary/30"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-semibold">{game.name}</h3>
                    <Badge tone="live">Live</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {game.players.length} pemain · Round {played + 1}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-sm font-semibold text-primary">
                    Lanjutkan
                    <ChevronRight size={16} />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {completedGames.length > 0 ? (
        <section className="mt-7">
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Game Selesai
          </h2>
          <div className="space-y-2">
            {completedGames.map((game) => {
              const champion = getLeaderboard(game)[0];
              return (
                <Link
                  key={game.id}
                  href={`/game/${game.id}`}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 transition hover:border-primary/30"
                >
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-medium">{game.name}</h3>
                    <p className="text-xs text-muted">
                      {formatDate(game.endedAt ?? game.createdAt)} · {game.players.length} pemain
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted">Juara</p>
                    <p className="text-sm font-semibold text-primary-dark">
                      {champion?.player.name ?? "-"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}
    </AppShell>
  );
}
