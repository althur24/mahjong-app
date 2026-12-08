"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ChevronRight,
  CloudOff,
  CloudUpload,
  Loader2,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { HomeNav } from "@/components/game/nav";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { AppShell } from "@/components/ui/shell";
import { ApiError, deleteGame as deleteGameApi } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import { getLeaderboard } from "@/lib/ledger";
import { useGameStore } from "@/lib/store";
import { checkConnection, forgetSavedGame, retryPending, reviveGame } from "@/lib/sync";
import type { Game } from "@/lib/types";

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
  const deleteLocalGame = useGameStore((state) => state.deleteGame);
  const restoreGame = useGameStore((state) => state.restoreGame);
  const syncStatus = useGameStore((state) => state.syncStatus);
  const dbConfigured = useGameStore((state) => state.dbConfigured);

  const [deleteTarget, setDeleteTarget] = useState<Game | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [syncDetail, setSyncDetail] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const activeGames = games.filter((game) => game.status === "active");
  const completedGames = games.filter((game) => game.status === "completed");

  const hour = new Date().getHours();
  const greeting =
    hour < 11
      ? "Selamat pagi"
      : hour < 15
        ? "Selamat siang"
        : hour < 19
          ? "Selamat sore"
          : "Selamat malam";

  const confirmDelete = async () => {
    if (!deleteTarget) return;

    const target = deleteTarget;
    setDeleteTarget(null);
    setDeleteError(null);

    // Hilangkan dari layar seketika, kembalikan bila server menolak.
    forgetSavedGame(target.id);
    deleteLocalGame(target.id);

    if (!dbConfigured) return;

    try {
      await deleteGameApi(target.id);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return;
      }
      reviveGame(target);
      restoreGame(target);
      setDeleteError(
        `Gagal menghapus "${target.name}" di server. Game dikembalikan.`,
      );
    }
  };

  return (
    <AppShell nav={<HomeNav active="home" />}>
      <header className="mb-6">
        <p className="text-sm text-muted">{greeting}</p>
        <h1 className="text-2xl font-bold tracking-tight">Mahjong Score</h1>
        <SyncIndicator
          status={syncStatus}
          configured={dbConfigured}
          checking={checking}
          detail={syncDetail}
          onRetry={async () => {
            setChecking(true);
            try {
              const result = await checkConnection();
              setSyncDetail(result.message ?? null);
              if (result.ok) retryPending();
            } finally {
              setChecking(false);
            }
          }}
        />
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
              <Link href="/game/new" className={buttonClasses({ size: "sm" })}>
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
              const played = game.rounds.filter(
                (round) => !round.voidedAt,
              ).length;
              return (
                <div
                  key={game.id}
                  className="rounded-2xl border border-line bg-white p-4"
                >
                  <Link href={`/game/${game.id}`} className="block">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="truncate font-semibold">{game.name}</h3>
                      <Badge tone="live">Live</Badge>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {game.players.length} pemain · Round {played + 1}
                    </p>
                  </Link>
                  <div className="mt-3 flex items-center justify-between">
                    <Link
                      href={`/game/${game.id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary"
                    >
                      Lanjutkan
                      <ChevronRight size={15} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError(null);
                        setDeleteTarget(game);
                      }}
                      aria-label={`Hapus game ${game.name}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-[#fbecec] hover:text-debit"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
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
                <div
                  key={game.id}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3"
                >
                  <Link
                    href={`/game/${game.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-medium">
                        {game.name}
                      </h3>
                      <p className="text-xs text-muted">
                        {formatDate(game.endedAt ?? game.createdAt)} ·{" "}
                        {game.players.length} pemain
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[11px] text-muted">Juara</p>
                      <p className="text-sm font-semibold text-primary-dark">
                        {champion?.player.name ?? "-"}
                      </p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError(null);
                      setDeleteTarget(game);
                    }}
                    aria-label={`Hapus game ${game.name}`}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-[#fbecec] hover:text-debit"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {deleteError ? (
        <p className="mt-4 rounded-xl bg-[#fbecec] px-3 py-2 text-xs text-debit">
          {deleteError}
        </p>
      ) : null}

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Hapus "${deleteTarget?.name ?? ""}"?`}
        description="Game ini akan dihapus permanen beserta seluruh round-nya. Leaderboard game ini tidak bisa dikembalikan."
        confirmLabel="Ya, hapus game"
        destructive
        onConfirm={confirmDelete}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError(null);
        }}
      />
    </AppShell>
  );
}

function SyncIndicator({
  status,
  configured,
  checking,
  detail,
  onRetry,
}: {
  status: "idle" | "saving" | "saved" | "error";
  configured: boolean;
  checking: boolean;
  detail: string | null;
  onRetry: () => void;
}) {
  if (status === "error") {
    return (
      <div className="mt-2">
        <button
          type="button"
          onClick={onRetry}
          disabled={checking}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#fbecec] px-2.5 py-1 text-[11px] font-medium text-debit disabled:opacity-60"
        >
          {checking ? (
            <Loader2 size={12} className="animate-spin" />
          ) : (
            <CloudOff size={12} />
          )}
          {checking ? "Memeriksa koneksi…" : "Gagal tersambung — ketuk untuk periksa"}
        </button>
        {detail ? (
          <p className="mt-1.5 rounded-xl bg-[#fbecec] px-3 py-2 text-[11px] leading-relaxed text-debit">
            {detail}
          </p>
        ) : null}
      </div>
    );
  }

  if (!configured) {
    return (
      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-pale px-2.5 py-1 text-[11px] text-muted">
        <CloudOff size={12} />
        Belum tersambung ke server — data hanya di perangkat ini
      </p>
    );
  }

  if (status === "saving") {
    return (
      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-pale px-2.5 py-1 text-[11px] text-muted">
        <Loader2 size={12} className="animate-spin" />
        Menyimpan…
      </p>
    );
  }

  return (
    <div className="mt-2">
      <p className="inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-[11px] text-primary-dark">
        <CloudUpload size={12} />
        Tersimpan di server
      </p>
      {detail ? (
        <p className="mt-1.5 rounded-xl bg-[#fbecec] px-3 py-2 text-[11px] leading-relaxed text-debit">
          {detail}
        </p>
      ) : null}
    </div>
  );
}
