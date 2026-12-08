"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  ChevronRight,
  Flag,
  Home,
  Pencil,
  Play,
  Trash2,
  Trophy,
} from "lucide-react";
import { PlayerChips } from "@/components/game/player-option";
import { BalanceRow } from "@/components/game/balance-row";
import { GameNav } from "@/components/game/nav";
import { PlayerSelectList } from "@/components/game/player-select-list";
import { ApiError, deleteGame as deleteGameApi } from "@/lib/api";
import { forgetSavedGame, reviveGame } from "@/lib/sync";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { PageHeader } from "@/components/ui/page-header";
import { AppShell } from "@/components/ui/shell";
import { fmtNumber, formatDate, winTypeLabel } from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import { getLeaderboard } from "@/lib/ledger";
import { useGameStore } from "@/lib/store";
import type { Game } from "@/lib/types";

export default function GamePage() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <AppShell>
        <div className="h-7 w-40 animate-pulse rounded bg-line" />
        <div className="mt-4 h-36 w-full animate-pulse rounded-2xl bg-line" />
        <div className="mt-3 h-24 w-full animate-pulse rounded-2xl bg-line" />
      </AppShell>
    );
  }
  return <GameScreen />;
}

function GameScreen() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const deleteLocalGame = useGameStore((state) => state.deleteGame);
  const restoreGame = useGameStore((state) => state.restoreGame);
  const dbConfigured = useGameStore((state) => state.dbConfigured);
  const game = useGameStore((state) =>
    state.games.find((item) => item.id === params.id),
  );
  const startNextRound = useGameStore((state) => state.startNextRound);
  const setNextPlayers = useGameStore((state) => state.setNextPlayers);
  const endGame = useGameStore((state) => state.endGame);

  const [editing, setEditing] = useState(false);
  const [selectedNext, setSelectedNext] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  if (!game) {
    return (
      <AppShell>
        <PageHeader title="Game tidak ditemukan" backHref="/" />
        <Card>
          <p className="text-sm text-muted">
            Game ini tidak ada di perangkat ini.
          </p>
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

  if (game.status === "completed") {
    return <CompletedGame game={game} />;
  }

  const leaderboard = getLeaderboard(game);
  const playedRounds = game.rounds.filter((round) => !round.voidedAt);
  const roundNumber = playedRounds.length + 1;
  const lastRound = game.rounds[game.rounds.length - 1];
  const nameOf = (id: string) =>
    game.players.find((player) => player.id === id)?.name ?? "?";

  const beginEditing = () => {
    setSelectedNext(game.nextPlayerIds ?? []);
    setError(null);
    setEditing(true);
  };

  const toggleNext = (id: string) => {
    setSelectedNext((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      if (current.length >= 4) return current;
      return [...current, id];
    });
  };

  const saveNextPlayers = () => {
    const result = setNextPlayers(game.id, selectedNext);
    if (result.ok) {
      setEditing(false);
      setError(null);
    } else {
      setError(result.error);
    }
  };

  return (
    <AppShell nav={<GameNav gameId={game.id} active="game" />}>
      <header className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-xl font-bold tracking-tight">
              {game.name}
            </h1>
            <Badge tone="live">Live</Badge>
          </div>
          <p className="mt-0.5 text-xs text-muted">
            {game.players.length} pemain · {playedRounds.length} round selesai
          </p>
        </div>
        <Link
          href="/"
          aria-label="Ke Home"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-muted transition hover:bg-pale"
        >
          <Home size={17} />
        </Link>
      </header>

      {game.nextPlayerIds === null ? (
        <Card className="border-primary bg-primary text-white">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">
            Round {roundNumber}
          </p>
          <div className="mt-2">
            <PlayerChips
              names={game.currentPlayerIds.map(nameOf)}
              tone="dark"
            />
          </div>
          <Link
            href={`/game/${game.id}/result`}
            className={buttonClasses({
              size: "lg",
              className:
                "mt-4 w-full bg-white text-primary-dark hover:bg-soft",
            })}
          >
            <Play size={18} />
            Input Hasil Round
          </Link>
        </Card>
      ) : (
        <div className="space-y-3">
          {lastRound ? (
            <Card>
              <div className="flex items-center justify-between">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Round {lastRound.number} selesai
                </p>
                <Link
                  href={`/game/${game.id}/history`}
                  className="-my-2.5 inline-flex items-center gap-0.5 py-2.5 text-xs font-semibold text-primary"
                >
                  Detail
                  <ChevronRight size={13} />
                </Link>
              </div>
              <p className="mt-1 text-sm">
                <span className="font-semibold">
                  {nameOf(lastRound.winnerId)}
                </span>{" "}
                menang {winTypeLabel(lastRound.winType).toLowerCase()} ·{" "}
                {fmtNumber(lastRound.totalPoints)} poin
              </p>
            </Card>
          ) : null}

          <Card>
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Round berikutnya
              </p>
              <button
                type="button"
                onClick={beginEditing}
                className="-my-2.5 inline-flex items-center gap-1 px-1 py-2.5 text-xs font-semibold text-primary"
              >
                <Pencil size={12} />
                Ubah
              </button>
            </div>
            <div className="mt-2">
              <PlayerChips
                names={(game.nextPlayerIds ?? []).map(nameOf)}
              />
            </div>

            {editing ? (
              <div className="mt-3 rounded-xl border border-line p-3">
                <PlayerSelectList
                  players={game.players}
                  selectedIds={selectedNext}
                  onToggle={toggleNext}
                  max={4}
                  showWaiting
                />
                <p className="mt-2 text-xs text-muted">
                  {selectedNext.length} dari 4 dipilih
                </p>
                {error ? (
                  <p className="mt-2 text-xs text-debit">{error}</p>
                ) : null}
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={() => setEditing(false)}
                  >
                    Batal
                  </Button>
                  <Button
                    className="flex-1"
                    disabled={selectedNext.length !== 4}
                    onClick={saveNextPlayers}
                  >
                    Simpan
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                className="mt-4 w-full"
                onClick={() => startNextRound(game.id)}
              >
                <Play size={16} />
                Mulai Round {roundNumber}
              </Button>
            )}
          </Card>
        </div>
      )}

      <section className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Leaderboard</h2>
          <Link
            href={`/game/${game.id}/leaderboard`}
            className="-my-2.5 inline-flex items-center gap-0.5 py-2.5 text-xs font-semibold text-primary"
          >
            Lihat semua
            <ChevronRight size={13} />
          </Link>
        </div>
        <div className="space-y-1.5">
          {leaderboard.slice(0, 4).map((entry, index) => (
            <BalanceRow
              key={entry.player.id}
              rank={index + 1}
              name={entry.player.name}
              net={entry.net}
              balance={entry.balance}
              highlight={index === 0 && entry.net > 0}
              compact
            />
          ))}
        </div>
      </section>

      <div className="mt-7 space-y-2">
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => setConfirmEnd(true)}
        >
          <Flag size={16} />
          End Game
        </Button>
        <button
          type="button"
          onClick={() => setConfirmDelete(true)}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-debit transition hover:bg-[#fbecec]"
        >
          <Trash2 size={15} />
          Hapus Game
        </button>
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="Selesaikan game?"
        description="Saldo akhir akan dikunci, game masuk riwayat, dan tidak bisa dilanjutkan lagi."
        confirmLabel="Ya, akhiri game"
        onConfirm={() => {
          endGame(game.id);
          setConfirmEnd(false);
        }}
        onClose={() => setConfirmEnd(false)}
      />

      {deleteError ? (
        <p className="mt-3 rounded-xl bg-[#fbecec] px-3 py-2 text-xs text-debit">
          {deleteError}
        </p>
      ) : null}

      <ConfirmDialog
        open={confirmDelete}
        title={`Hapus "${game.name}"?`}
        description="Game akan dihapus permanen beserta seluruh round-nya, dari perangkat ini maupun server."
        confirmLabel={deleting ? "Menghapus…" : "Ya, hapus game"}
        destructive
        onConfirm={async () => {
          if (deleting) return;
          setDeleting(true);
          setDeleteError(null);

          const snapshot = game;
          forgetSavedGame(game.id);
          deleteLocalGame(game.id);
          router.push("/");

          if (!dbConfigured) return;

          try {
            await deleteGameApi(snapshot.id);
          } catch (error) {
            if (error instanceof ApiError && error.status === 404) return;
            reviveGame(snapshot);
            restoreGame(snapshot);
            router.push(`/game/${snapshot.id}`);
          }
        }}
        onClose={() => {
          if (!deleting) {
            setConfirmDelete(false);
            setDeleteError(null);
          }
        }}
      />
    </AppShell>
  );
}

function CompletedGame({ game }: { game: Game }) {
  const leaderboard = getLeaderboard(game);
  const champion = leaderboard[0];

  return (
    <AppShell nav={<GameNav gameId={game.id} active="game" />}>
      <PageHeader
        title={game.name}
        subtitle={`Selesai · ${formatDate(game.endedAt ?? game.createdAt)}`}
        backHref="/"
      />

      <Card className="border-transparent bg-primary text-white">
        <div className="flex items-center gap-2 text-white/70">
          <Trophy size={16} />
          <p className="text-[11px] font-semibold uppercase tracking-wider">
            Juara
          </p>
        </div>
        <p className="mt-1 text-xl font-bold">
          {champion?.player.name ?? "-"}
        </p>
        {champion ? (
          <p className="mt-0.5 text-sm text-white/80 tabular-nums">
            {champion.net > 0 ? "+" : ""}
            {fmtNumber(champion.net)} poin · saldo akhir{" "}
            {fmtNumber(champion.balance)}
          </p>
        ) : null}
      </Card>

      <section className="mt-5">
        <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
          Saldo Akhir
        </h2>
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
        <p className="mt-3 text-center text-xs text-muted">
          Starting points: {fmtNumber(game.startingPoints)}
        </p>
      </section>

      <Link
        href="/"
        className={buttonClasses({
          variant: "secondary",
          className: "mt-6 w-full",
        })}
      >
        Kembali ke Home
      </Link>
    </AppShell>
  );
}
