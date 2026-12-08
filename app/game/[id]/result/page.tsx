"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { CheckCircle2, Play } from "lucide-react";
import {
  PaymentRow,
  RoundDeltaList,
} from "@/components/game/payment-row";
import { PlayerChips, PlayerOption } from "@/components/game/player-option";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import { AppShell } from "@/components/ui/shell";
import { cn } from "@/lib/cn";
import { fmtNumber, winTypeLabel } from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import {
  calculatePayment,
  type PaymentResult,
} from "@/lib/payment";
import { useGameStore } from "@/lib/store";
import type { Game, WinType } from "@/lib/types";

type Preview = Extract<PaymentResult, { ok: true }>;
type Step = "input" | "review" | "saved";

export default function ResultPage() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <AppShell>
        <div className="h-6 w-40 animate-pulse rounded bg-line" />
        <div className="mt-4 h-72 w-full animate-pulse rounded-2xl bg-line" />
      </AppShell>
    );
  }
  return <ResultScreen />;
}

function ResultScreen() {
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

  return <ResultFlow game={game} />;
}

function ResultFlow({ game }: { game: Game }) {
  const router = useRouter();
  const confirmRound = useGameStore((state) => state.confirmRound);
  const startNextRound = useGameStore((state) => state.startNextRound);

  const [step, setStep] = useState<Step>("input");
  const [winnerId, setWinnerId] = useState<string | null>(null);
  const [winType, setWinType] = useState<WinType | null>(null);
  const [discarderId, setDiscarderId] = useState<string | null>(null);
  const [points, setPoints] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const submittedRef = useRef(false);

  const playedRounds = game.rounds.filter((round) => !round.voidedAt);
  const roundNumber = playedRounds.length + 1;
  const totalPoints = Number(points);
  const nameOf = (id: string) =>
    game.players.find((player) => player.id === id)?.name ?? "?";
  const activePlayers = game.currentPlayerIds.map((id) => ({
    id,
    name: nameOf(id),
  }));
  const otherPlayers = activePlayers.filter(
    (player) => player.id !== winnerId,
  );

  const notice =
    game.status !== "active"
      ? "Game ini sudah selesai."
      : game.nextPlayerIds !== null && step !== "saved"
        ? "Round ini sudah dicatat. Mulai round berikutnya dari dashboard."
        : null;

  if (notice) {
    return (
      <AppShell>
        <PageHeader title="Hasil Round" backHref={`/game/${game.id}`} />
        <Card className="text-center">
          <p className="text-sm text-muted">{notice}</p>
          <Link
            href={`/game/${game.id}`}
            className={buttonClasses({ className: "mt-4 w-full" })}
          >
            Ke Dashboard
          </Link>
        </Card>
      </AppShell>
    );
  }

  const selectWinner = (id: string) => {
    setWinnerId(id);
    setError(null);
    if (discarderId === id) setDiscarderId(null);
  };

  const review = () => {
    if (!winnerId) {
      setError("Pilih pemenang round ini.");
      return;
    }
    if (!winType) {
      setError("Pilih jenis kemenangan.");
      return;
    }
    if (winType === "discard" && !discarderId) {
      setError("Pilih pemain yang membuang kartu.");
      return;
    }
    if (!Number.isInteger(totalPoints) || totalPoints <= 0) {
      setError("Total poin harus bilangan bulat lebih dari 0.");
      return;
    }

    const result = calculatePayment({
      activePlayerIds: game.currentPlayerIds,
      winnerId,
      winType,
      discarderId: winType === "discard" ? discarderId ?? undefined : undefined,
      totalPoints,
      discardScheme: game.discardScheme,
    });

    if (!result.ok) {
      setError(result.error);
      return;
    }

    setError(null);
    setPreview(result);
    setStep("review");
  };

  const confirm = () => {
    if (!preview || !winnerId || !winType) return;
    if (submittedRef.current) return;
    submittedRef.current = true;

    const result = confirmRound(game.id, {
      winnerId,
      winType,
      discarderId:
        winType === "discard" ? discarderId ?? undefined : undefined,
      totalPoints,
    });

    if (!result.ok) {
      submittedRef.current = false;
      setError(result.error);
      return;
    }

    setStep("saved");
  };

  if (step === "review" && preview) {
    return (
      <AppShell>
        <PageHeader
          title="Review Pembayaran"
          subtitle={`Round ${roundNumber} · ${winTypeLabel(winType ?? "self_draw")}`}
          backHref={`/game/${game.id}`}
        />

        <Card>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Round {roundNumber}
          </p>
          <p className="mt-1 text-base font-semibold">
            {nameOf(winnerId ?? "")} menang
          </p>
          <p className="text-sm text-muted">
            {winTypeLabel(winType ?? "self_draw")} ·{" "}
            {fmtNumber(totalPoints)} poin
            {winType === "discard" && discarderId
              ? ` · Dibuang ${nameOf(discarderId)}`
              : ""}
          </p>
        </Card>

        <section className="mt-5">
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Rincian Pembayaran
          </h2>
          <div className="space-y-1.5">
            {preview.lines.map((line) => (
              <PaymentRow
                key={`${line.fromId}-${line.toId}`}
                fromName={nameOf(line.fromId)}
                toName={nameOf(line.toId)}
                amount={line.amount}
              />
            ))}
          </div>
        </section>

        <Card className="mt-4 bg-pale">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">Diterima pemenang</p>
            <p className="text-xl font-bold tabular-nums text-credit">
              +{fmtNumber(preview.winnerTotal)}
            </p>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-muted">
            <span className="tabular-nums">
              Total dibayar {fmtNumber(preview.totalDebits)} · diterima{" "}
              {fmtNumber(preview.totalCredits)}
            </span>
            {preview.balanced ? (
              <Badge tone="live">Seimbang</Badge>
            ) : (
              <Badge tone="warning">Tidak seimbang</Badge>
            )}
          </div>
        </Card>

        {error ? (
          <p className="mt-3 rounded-xl bg-[#fbecec] px-3 py-2 text-xs text-debit">
            {error}
          </p>
        ) : null}

        <div className="mt-5 space-y-2">
          <Button
            className="w-full"
            size="lg"
            disabled={!preview.balanced}
            onClick={confirm}
          >
            Konfirmasi Hasil
          </Button>
          <Button
            variant="secondary"
            className="w-full"
            onClick={() => setStep("input")}
          >
            Ubah Hasil
          </Button>
        </div>
      </AppShell>
    );
  }

  if (step === "saved" && preview) {
    const deltaEntries = game.currentPlayerIds.map((id) => ({
      id,
      name: nameOf(id),
      delta: preview.lines.reduce(
        (sum, line) =>
          sum +
          (line.toId === id ? line.amount : 0) -
          (line.fromId === id ? line.amount : 0),
        0,
      ),
    }));

    return (
      <AppShell>
        <div className="mb-5 flex flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-soft text-primary">
            <CheckCircle2 size={28} />
          </span>
          <h1 className="mt-3 text-lg font-semibold">Hasil tersimpan</h1>
          <p className="mt-1 text-sm text-muted">
            {nameOf(winnerId ?? "")} menang{" "}
            {winTypeLabel(winType ?? "self_draw").toLowerCase()} ·{" "}
            {fmtNumber(totalPoints)} poin
          </p>
        </div>

        <Card>
          <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Perubahan Saldo
          </h2>
          <RoundDeltaList entries={deltaEntries} highlightId={winnerId ?? undefined} />
          <p className="mt-3 text-xs text-muted">
            Saldo semua pemain sudah diperbarui.
          </p>
        </Card>

        <Card className="mt-4">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Round Berikutnya
          </h2>
          <div className="mt-2">
            <PlayerChips
              names={(game.nextPlayerIds ?? []).map(nameOf)}
            />
          </div>
          <Button
            className="mt-4 w-full"
            onClick={() => {
              startNextRound(game.id);
              router.push(`/game/${game.id}`);
            }}
          >
            <Play size={16} />
            Mulai Round Berikutnya
          </Button>
        </Card>

        <Link
          href={`/game/${game.id}`}
          className={cn(
            buttonClasses({ variant: "secondary", className: "mt-3 w-full" }),
          )}
        >
          Ke Dashboard
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <PageHeader
        title={`Hasil Round ${roundNumber}`}
        subtitle={game.name}
        backHref={`/game/${game.id}`}
      />

      <section>
        <h2 className="mb-2 text-sm font-medium">Siapa yang menang?</h2>
        <div className="grid grid-cols-2 gap-2">
          {activePlayers.map((player) => (
            <PlayerOption
              key={player.id}
              name={player.name}
              selected={winnerId === player.id}
              onClick={() => selectWinner(player.id)}
            />
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="mb-2 text-sm font-medium">Jenis kemenangan</h2>
        <Segmented
          options={[
            { value: "discard", label: "Discard" },
            { value: "self_draw", label: "Self Draw" },
          ]}
          value={winType}
          onChange={(value) => {
            setWinType(value);
            setError(null);
            if (value === "self_draw") setDiscarderId(null);
          }}
        />
      </section>

      {winType === "discard" ? (
        <section className="mt-5">
          <h2 className="mb-2 text-sm font-medium">
            Siapa yang membuang kartu?
          </h2>
          {winnerId ? (
            <div className="grid grid-cols-2 gap-2">
              {otherPlayers.map((player) => (
                <PlayerOption
                  key={player.id}
                  name={player.name}
                  selected={discarderId === player.id}
                  onClick={() => {
                    setDiscarderId(player.id);
                    setError(null);
                  }}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-muted">
              Pilih pemenang terlebih dahulu.
            </p>
          )}
        </section>
      ) : null}

      <section className="mt-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">
            Total poin untuk pemenang
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            value={points}
            onChange={(event) => {
              setPoints(event.target.value);
              setError(null);
            }}
            placeholder="0"
            className="h-16 w-full rounded-2xl border border-line bg-white px-4 text-3xl font-bold tabular-nums outline-none transition placeholder:text-line focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
          <span className="mt-1.5 block text-xs text-muted">
            Masukkan total poin yang diterima pemenang. Aplikasi yang membagi
            ke pembayar.
          </span>
        </label>
      </section>

      {error ? (
        <p className="mt-4 rounded-xl bg-[#fbecec] px-3 py-2 text-xs text-debit">
          {error}
        </p>
      ) : null}

      <Button className="mt-5 w-full" size="lg" onClick={review}>
        Review Pembayaran
      </Button>
    </AppShell>
  );
}
