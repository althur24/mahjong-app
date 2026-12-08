"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { PlayerSelectList } from "@/components/game/player-select-list";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChoiceCard } from "@/components/ui/choice-card";
import { Field, TextInput } from "@/components/ui/form";
import { AppShell } from "@/components/ui/shell";
import {
  discardDescriptions,
  discardLabels,
  fmtNumber,
  rotationDescriptions,
  rotationLabels,
} from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import { useGameStore } from "@/lib/store";
import type { DiscardScheme, RotationPolicy } from "@/lib/types";

const rotationPolicies: RotationPolicy[] = [
  "sequential",
  "winner_out",
  "manual",
];
const discardSchemes: DiscardScheme[] = ["full", "half"];
const stepTitles = ["Buat game baru", "Setup permainan", "Pilih pemain Round 1"];

export default function NewGamePage() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <AppShell>
        <div className="h-6 w-40 animate-pulse rounded bg-line" />
        <div className="mt-4 h-64 w-full animate-pulse rounded-2xl bg-line" />
      </AppShell>
    );
  }
  return <NewGameWizard />;
}

function NewGameWizard() {
  const router = useRouter();
  const settings = useGameStore((state) => state.settings);
  const createGame = useGameStore((state) => state.createGame);

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [players, setPlayers] = useState<string[]>([]);
  const [playerInput, setPlayerInput] = useState("");
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [startingPoints, setStartingPoints] = useState(
    String(settings.startingPoints),
  );
  const [rotation, setRotation] = useState<RotationPolicy>(
    settings.rotationPolicy,
  );
  const [discard, setDiscard] = useState<DiscardScheme>(
    settings.discardScheme,
  );
  const [firstFour, setFirstFour] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const addPlayer = () => {
    const value = playerInput.trim();
    if (!value) return;
    if (players.some((player) => player.toLowerCase() === value.toLowerCase())) {
      setPlayerError("Nama pemain sudah ada.");
      return;
    }
    setPlayers((current) => [...current, value]);
    setPlayerInput("");
    setPlayerError(null);
  };

  const removePlayer = (playerName: string) => {
    setPlayers((current) => current.filter((item) => item !== playerName));
    setFirstFour((current) =>
      current.filter((item) => item !== playerName),
    );
  };

  const toggleFirstFour = (playerName: string) => {
    setFirstFour((current) => {
      if (current.includes(playerName)) {
        return current.filter((item) => item !== playerName);
      }
      if (current.length >= 4) return current;
      return [...current, playerName];
    });
  };

  const goBack = () => {
    if (step === 0) {
      router.push("/");
    } else {
      setStep((current) => current - 1);
    }
  };

  const pointsNumber = Number(startingPoints);
  const pointsValid = Number.isInteger(pointsNumber) && pointsNumber > 0;

  const canContinue =
    step === 0
      ? players.length >= 4
      : step === 1
        ? pointsValid
        : firstFour.length === 4;

  const startGame = () => {
    if (firstFour.length !== 4) {
      setError("Pilih tepat 4 pemain untuk Round 1.");
      return;
    }
    const indexes = firstFour.map((playerName) =>
      players.indexOf(playerName),
    );
    const gameId = createGame({
      name,
      playerNames: players,
      startingPoints: pointsNumber,
      rotationPolicy: rotation,
      discardScheme: discard,
      firstPlayerIndexes: indexes,
    });
    router.push(`/game/${gameId}`);
  };

  return (
    <AppShell>
      <header className="mb-4 flex items-center gap-3">
        <button
          type="button"
          onClick={goBack}
          aria-label="Kembali"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:bg-pale"
        >
          <ArrowLeft size={18} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-medium text-muted">
            Langkah {step + 1} dari 3
          </p>
          <h1 className="truncate text-lg font-semibold tracking-tight">
            {stepTitles[step]}
          </h1>
        </div>
      </header>

      <div className="mb-5 flex gap-1.5">
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full ${
              index <= step ? "bg-primary" : "bg-line"
            }`}
          />
        ))}
      </div>

      {step === 0 ? (
        <div className="space-y-5">
          <Field label="Nama game" hint="Opsional. Kosongkan untuk nama otomatis.">
            <TextInput
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Friday Mahjong"
              maxLength={40}
            />
          </Field>

          <div>
            <p className="text-sm font-medium">
              Pemain{" "}
              <span className="font-normal text-muted">(minimal 4)</span>
            </p>
            <div className="mt-2 flex gap-2">
              <TextInput
                value={playerInput}
                onChange={(event) => {
                  setPlayerInput(event.target.value);
                  setPlayerError(null);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addPlayer();
                  }
                }}
                placeholder="Nama pemain"
                maxLength={24}
              />
              <Button
                type="button"
                variant="secondary"
                onClick={addPlayer}
                disabled={!playerInput.trim()}
              >
                <Plus size={16} />
                Tambah
              </Button>
            </div>
            {playerError ? (
              <p className="mt-1.5 text-xs text-debit">{playerError}</p>
            ) : null}

            {players.length > 0 ? (
              <ul className="mt-3 space-y-1.5">
                {players.map((player) => (
                  <li
                    key={player}
                    className="flex items-center gap-3 rounded-xl border border-line bg-white px-3 py-2"
                  >
                    <Avatar name={player} className="h-8 w-8" />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {player}
                    </span>
                    <button
                      type="button"
                      onClick={() => removePlayer(player)}
                      aria-label={`Hapus ${player}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-muted transition hover:bg-[#fbecec] hover:text-debit"
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            <p className="mt-2 text-xs text-muted">
              {players.length} pemain ditambahkan
              {players.length < 4
                ? ` · butuh ${4 - players.length} lagi`
                : ""}
            </p>
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4">
          <Card>
            <Field label="Starting points" hint="Modal awal tiap pemain.">
              <TextInput
                type="number"
                inputMode="numeric"
                min={1}
                value={startingPoints}
                onChange={(event) => setStartingPoints(event.target.value)}
              />
            </Field>
            {!pointsValid ? (
              <p className="mt-2 text-xs text-debit">
                Isi angka bulat lebih dari 0.
              </p>
            ) : null}
          </Card>

          <Card>
            <h2 className="text-sm font-semibold">Rotasi pemain</h2>
            <div className="mt-3 space-y-2">
              {rotationPolicies.map((policy) => (
                <ChoiceCard
                  key={policy}
                  title={rotationLabels[policy]}
                  description={rotationDescriptions[policy]}
                  selected={rotation === policy}
                  onClick={() => setRotation(policy)}
                />
              ))}
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-semibold">Pembayaran Discard</h2>
            <div className="mt-3 space-y-2">
              {discardSchemes.map((scheme) => (
                <ChoiceCard
                  key={scheme}
                  title={discardLabels[scheme]}
                  description={discardDescriptions[scheme]}
                  selected={discard === scheme}
                  onClick={() => setDiscard(scheme)}
                />
              ))}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Self Draw selalu dibagi rata ke tiga lawan.
            </p>
          </Card>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <p className="text-sm text-muted">
            Pilih tepat 4 pemain yang bermain di Round 1. Sisanya menunggu.
          </p>

          <PlayerSelectList
            players={players.map((player, index) => ({
              id: String(index),
              name: player,
            }))}
            selectedIds={firstFour.map((player) =>
              String(players.indexOf(player)),
            )}
            onToggle={(id) => toggleFirstFour(players[Number(id)])}
            max={4}
            showWaiting
          />

          <p className="text-xs text-muted">
            {firstFour.length} dari 4 dipilih
          </p>

          <Card className="bg-pale">
            <h2 className="text-sm font-semibold">Ringkasan</h2>
            <dl className="mt-2 space-y-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Pemain</dt>
                <dd className="font-medium">{players.length} orang</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Starting points</dt>
                <dd className="font-medium tabular-nums">
                  {fmtNumber(pointsNumber)} / pemain
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Rotasi</dt>
                <dd className="font-medium">{rotationLabels[rotation]}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Discard</dt>
                <dd className="text-right font-medium">
                  {discardLabels[discard]}
                </dd>
              </div>
            </dl>
          </Card>

          {error ? (
            <p className="rounded-xl bg-[#fbecec] px-3 py-2 text-xs text-debit">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-6">
        {step < 2 ? (
          <Button
            className="w-full"
            size="lg"
            disabled={!canContinue}
            onClick={() => setStep((current) => current + 1)}
          >
            Lanjut
          </Button>
        ) : (
          <Button
            className="w-full"
            size="lg"
            disabled={!canContinue}
            onClick={startGame}
          >
            Start Game
          </Button>
        )}
        {!canContinue ? (
          <p className="mt-2 text-center text-xs text-muted">
            {step === 0
              ? "Tambahkan minimal 4 pemain dulu."
              : step === 1
                ? "Lengkapi starting points dulu."
                : "Pilih tepat 4 pemain untuk lanjut."}
          </p>
        ) : null}
      </div>
    </AppShell>
  );
}
