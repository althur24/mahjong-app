"use client";

import { useState } from "react";
import { Pencil, Play } from "lucide-react";
import { PlayerChips } from "@/components/game/player-option";
import { PlayerSelectList } from "@/components/game/player-select-list";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { rotationLabels } from "@/lib/format";
import { useGameStore } from "@/lib/store";
import type { Game } from "@/lib/types";

export function NextRoundCard({
  game,
  roundNumber,
  startLabel,
  onStarted,
}: {
  game: Game;
  roundNumber: number;
  startLabel?: string;
  onStarted?: () => void;
}) {
  const setNextPlayers = useGameStore((state) => state.setNextPlayers);
  const startNextRound = useGameStore((state) => state.startNextRound);

  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const nextIds = game.nextPlayerIds ?? [];
  const nameOf = (id: string) =>
    game.players.find((player) => player.id === id)?.name ?? "?";
  const canEdit = game.players.length > 4;

  const beginEditing = () => {
    setSelected(nextIds);
    setError(null);
    setNotice(null);
    setEditing(true);
  };

  const toggle = (id: string) => {
    setSelected((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      if (current.length >= 4) return current;
      return [...current, id];
    });
    setError(null);
  };

  const save = () => {
    const result = setNextPlayers(game.id, selected);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setEditing(false);
    setNotice("Susunan pemain round berikutnya disimpan.");
  };

  return (
    <Card>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
          Round berikutnya
        </p>
        {!editing && canEdit ? (
          <button
            type="button"
            onClick={beginEditing}
            className="-my-2.5 inline-flex items-center gap-1 px-1 py-2.5 text-xs font-semibold text-primary"
          >
            <Pencil size={12} />
            Ubah Pemain
          </button>
        ) : null}
      </div>

      {!editing ? (
        <>
          <div className="mt-2">
            <PlayerChips names={nextIds.map(nameOf)} />
          </div>

          <p className="mt-2 text-[11px] text-muted">
            Rotasi {rotationLabels[game.rotationPolicy]}
            {game.rotationPolicy === "manual"
              ? " — pilih sendiri empat pemain tiap round."
              : " — saran bisa diubah sebelum round dimulai."}
          </p>

          {notice ? (
            <p className="mt-2 rounded-lg bg-soft px-2.5 py-1.5 text-[11px] text-primary-dark">
              {notice}
            </p>
          ) : null}

          {!canEdit ? (
            <p className="mt-2 text-[11px] text-muted">
              Semua {game.players.length} pemain sudah ikut round ini, jadi
              susunannya tidak berubah.
            </p>
          ) : null}

          <Button
            className="mt-4 w-full"
            onClick={() => {
              startNextRound(game.id);
              onStarted?.();
            }}
          >
            <Play size={16} />
            {startLabel ?? `Mulai Round ${roundNumber}`}
          </Button>
        </>
      ) : (
        <div className="mt-3">
          <p className="mb-2 text-xs text-muted">
            Ketuk untuk membatalkan pilihan, lalu pilih 4 pemain baru.
          </p>
          <PlayerSelectList
            players={game.players}
            selectedIds={selected}
            onToggle={toggle}
            max={4}
            showWaiting
          />
          <p className="mt-2 text-xs text-muted">
            {selected.length} dari 4 dipilih
          </p>
          {error ? (
            <p className="mt-2 text-xs text-debit">{error}</p>
          ) : null}
          <div className="mt-3 flex gap-2">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={() => {
                setEditing(false);
                setError(null);
              }}
            >
              Batal
            </Button>
            <Button
              className="flex-1"
              disabled={selected.length !== 4}
              onClick={save}
            >
              Simpan
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
