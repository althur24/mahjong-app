"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ChevronDown, History as HistoryIcon } from "lucide-react";
import { GameNav } from "@/components/game/nav";
import {
  PaymentRow,
  RoundDeltaList,
} from "@/components/game/payment-row";
import { PlayerChips } from "@/components/game/player-option";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/ui/page-header";
import { AppShell } from "@/components/ui/shell";
import { cn } from "@/lib/cn";
import {
  fmtNumber,
  formatDateTime,
  winTypeLabel,
} from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import { getRoundDeltas } from "@/lib/ledger";
import { useGameStore } from "@/lib/store";
import type { Round } from "@/lib/types";

export default function HistoryPage() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <AppShell>
        <div className="h-6 w-28 animate-pulse rounded bg-line" />
        <div className="mt-4 h-20 w-full animate-pulse rounded-2xl bg-line" />
        <div className="mt-2 h-20 w-full animate-pulse rounded-2xl bg-line" />
      </AppShell>
    );
  }
  return <HistoryScreen />;
}

function HistoryScreen() {
  const params = useParams<{ id: string }>();
  const game = useGameStore((state) =>
    state.games.find((item) => item.id === params.id),
  );
  const voidRound = useGameStore((state) => state.voidRound);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [voidTarget, setVoidTarget] = useState<Round | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const rounds = [...game.rounds].reverse();
  const nameOf = (id: string) =>
    game.players.find((player) => player.id === id)?.name ?? "?";

  const canVoid = (round: Round) =>
    game.status === "active" &&
    !round.voidedAt &&
    game.rounds[game.rounds.length - 1]?.id === round.id &&
    game.nextPlayerIds !== null;

  const handleVoid = () => {
    if (!voidTarget) return;
    const result = voidRound(game.id, voidTarget.id);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    setVoidTarget(null);
    setExpandedId(null);
  };

  return (
    <AppShell nav={<GameNav gameId={game.id} active="history" />}>
      <PageHeader
        title="History"
        subtitle={`${game.name} · ${rounds.length} round tercatat`}
        backHref={`/game/${game.id}`}
      />

      {rounds.length === 0 ? (
        <EmptyState
          icon={<HistoryIcon size={22} />}
          title="Belum ada round"
          description="Hasil round yang dikonfirmasi akan muncul di sini beserta rincian pembayarannya."
        />
      ) : (
        <div className="space-y-2">
          {rounds.map((round) => {
            const open = expandedId === round.id;
            const deltas = getRoundDeltas(round);
            return (
              <RoundCard
                key={round.id}
                round={round}
                open={open}
                nameOf={nameOf}
                deltas={deltas}
                canVoid={canVoid(round)}
                onToggle={() =>
                  setExpandedId(open ? null : round.id)
                }
                onVoid={() => setVoidTarget(round)}
              />
            );
          })}
        </div>
      )}

      {error ? (
        <p className="mt-3 rounded-xl bg-[#fbecec] px-3 py-2 text-xs text-debit">
          {error}
        </p>
      ) : null}

      <ConfirmDialog
        open={voidTarget !== null}
        title={`Batalkan Round ${voidTarget?.number ?? ""}?`}
        description="Transaksi round ini akan dibalik dan saldo semua pemain dikembalikan. Round tetap tercatat sebagai dibatalkan."
        confirmLabel="Ya, batalkan round"
        destructive
        onConfirm={handleVoid}
        onClose={() => setVoidTarget(null)}
      />
    </AppShell>
  );
}

function RoundCard({
  round,
  open,
  nameOf,
  deltas,
  canVoid,
  onToggle,
  onVoid,
}: {
  round: Round;
  open: boolean;
  nameOf: (id: string) => string;
  deltas: Record<string, number>;
  canVoid: boolean;
  onToggle: () => void;
  onVoid: () => void;
}) {
  const deltaEntries = round.activePlayerIds.map((id) => ({
    id,
    name: nameOf(id),
    delta: deltas[id] ?? 0,
  }));

  return (
    <Card className="overflow-hidden p-0">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 p-4 text-left"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold">
              Round {round.number} · {nameOf(round.winnerId)}
            </p>
            {round.voidedAt ? (
              <Badge tone="warning">Dibatalkan</Badge>
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-muted">
            {winTypeLabel(round.winType)} ·{" "}
            {fmtNumber(round.totalPoints)} poin
          </p>
        </div>
        <ChevronDown
          size={18}
          className={cn(
            "shrink-0 text-muted transition",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <div className="space-y-4 border-t border-line px-4 pb-4 pt-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Pemain aktif
            </p>
            <div className="mt-1.5">
              <PlayerChips
                names={round.activePlayerIds.map(nameOf)}
              />
            </div>
            {round.discarderId ? (
              <p className="mt-2 text-xs text-muted">
                Membuang: {nameOf(round.discarderId)}
              </p>
            ) : null}
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Rincian pembayaran
            </p>
            <div className="mt-1.5 space-y-1.5">
              {round.lines.map((line) => (
                <PaymentRow
                  key={`${line.fromId}-${line.toId}`}
                  fromName={nameOf(line.fromId)}
                  toName={nameOf(line.toId)}
                  amount={line.amount}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
              Perubahan saldo
            </p>
            <RoundDeltaList
              entries={deltaEntries}
              highlightId={round.winnerId}
            />
          </div>

          <p className="text-[11px] text-muted">
            Dicatat {formatDateTime(round.createdAt)}
            {round.voidedAt
              ? ` · Dibatalkan ${formatDateTime(round.voidedAt)}`
              : ""}
          </p>

          {canVoid ? (
            <Button variant="danger" size="sm" onClick={onVoid}>
              Batalkan Round
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
