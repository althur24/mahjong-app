"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { BalanceRow } from "@/components/game/balance-row";
import { GameNav } from "@/components/game/nav";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { AppShell } from "@/components/ui/shell";
import { fmtNumber } from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import { getLeaderboard } from "@/lib/ledger";
import { useGameStore } from "@/lib/store";

export default function LeaderboardPage() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <AppShell>
        <div className="h-6 w-32 animate-pulse rounded bg-line" />
        <div className="mt-4 h-64 w-full animate-pulse rounded-2xl bg-line" />
      </AppShell>
    );
  }
  return <LeaderboardScreen />;
}

function LeaderboardScreen() {
  const params = useParams<{ id: string }>();
  const game = useGameStore((state) =>
    state.games.find((item) => item.id === params.id),
  );

  if (!game) {
    return (
      <AppShell>
        <PageHeader title="Game tidak ditemukan" backHref="/" />
        <Card>
          <p className="text-sm text-muted">Game ini tidak tersedia.</p>
          <Link
            href="/"
            className={buttonClasses({ className: "mt-4 w-full" })}
          >
            Kembali ke Home
          </Link>
        </Card>
      </AppShell>
    );
  }

  const leaderboard = getLeaderboard(game);
  const played = game.rounds.filter((round) => !round.voidedAt).length;

  return (
    <AppShell nav={<GameNav gameId={game.id} active="leaderboard" />}>
      <PageHeader
        title="Leaderboard"
        subtitle={`${game.name} · ${played} round`}
        backHref={`/game/${game.id}`}
      />

      <div className="space-y-1.5">
        {leaderboard.map((entry, index) => (
          <BalanceRow
            key={entry.player.id}
            rank={index + 1}
            name={entry.player.name}
            net={entry.net}
            balance={entry.balance}
            highlight={index === 0 && entry.net > 0}
          />
        ))}
      </div>

      <p className="mt-4 text-center text-xs text-muted">
        Starting points: {fmtNumber(game.startingPoints)} / pemain
      </p>
      <p className="mt-1 text-center text-[11px] leading-relaxed text-muted">
        Net adalah perubahan dari starting points. Pemain yang menunggu tetap
        muncul tanpa perubahan saldo.
      </p>
    </AppShell>
  );
}
