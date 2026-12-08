"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { ApiError, deleteGame as deleteGameApi } from "@/lib/api";
import { forgetSavedGame } from "@/lib/sync";
import { HomeNav } from "@/components/game/nav";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChoiceCard } from "@/components/ui/choice-card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Field, TextInput } from "@/components/ui/form";
import { PageHeader } from "@/components/ui/page-header";
import { AppShell } from "@/components/ui/shell";
import {
  discardDescriptions,
  discardLabels,
  rotationDescriptions,
  rotationLabels,
} from "@/lib/format";
import { useMounted } from "@/lib/hooks";
import { DEFAULT_SETTINGS, useGameStore } from "@/lib/store";
import type { DiscardScheme, RotationPolicy } from "@/lib/types";

const rotationPolicies: RotationPolicy[] = [
  "sequential",
  "winner_out",
  "manual",
];
const discardSchemes: DiscardScheme[] = ["full", "half"];

export default function SettingsPage() {
  const mounted = useMounted();
  if (!mounted) {
    return (
      <AppShell nav={<HomeNav active="settings" />}>
        <div className="h-6 w-32 animate-pulse rounded bg-line" />
        <div className="mt-4 h-40 w-full animate-pulse rounded-2xl bg-line" />
      </AppShell>
    );
  }
  return <SettingsContent />;
}

function SettingsContent() {
  const settings = useGameStore((state) => state.settings);
  const updateSettings = useGameStore((state) => state.updateSettings);
  const resetAll = useGameStore((state) => state.resetAll);
  const games = useGameStore((state) => state.games);
  const dbConfigured = useGameStore((state) => state.dbConfigured);
  const router = useRouter();

  const [startingPoints, setStartingPoints] = useState(
    String(settings.startingPoints),
  );
  const [rotation, setRotation] = useState<RotationPolicy>(
    settings.rotationPolicy,
  );
  const [discard, setDiscard] = useState<DiscardScheme>(
    settings.discardScheme,
  );
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const save = () => {
    const points = Number(startingPoints);
    if (!Number.isInteger(points) || points <= 0) {
      setError("Starting points harus bilangan bulat lebih dari 0.");
      return;
    }
    updateSettings({
      startingPoints: points,
      rotationPolicy: rotation,
      discardScheme: discard,
    });
    setError(null);
    setSaved(true);
  };

  const reset = async () => {
    if (resetting) return;
    setResetting(true);
    setError(null);

    let failed = 0;

    try {
      if (dbConfigured) {
        const results = await Promise.all(
          games.map(async (game) => {
            try {
              await deleteGameApi(game.id);
              return true;
            } catch (error) {
              return error instanceof ApiError && error.status === 404;
            }
          }),
        );
        failed = results.filter((ok) => !ok).length;
      }

      for (const game of games) {
        forgetSavedGame(game.id);
      }
      resetAll();
      setStartingPoints(String(DEFAULT_SETTINGS.startingPoints));
      setRotation(DEFAULT_SETTINGS.rotationPolicy);
      setDiscard(DEFAULT_SETTINGS.discardScheme);
      setSaved(false);
      setConfirmReset(false);

      if (failed > 0) {
        setError(
          `${failed} game gagal dihapus dari server. Ketuk Reset Data lagi untuk mencoba ulang.`,
        );
      }
    } finally {
      setResetting(false);
    }
  };

  const logout = async () => {
    if (logoutLoading) return;
    setLogoutLoading(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // cookie tetap dihapus oleh server bila request sampai; lanjut keluar.
    } finally {
      router.replace("/login");
      router.refresh();
    }
  };

  return (
    <AppShell nav={<HomeNav active="settings" />}>
      <PageHeader
        title="Settings"
        subtitle="Preferensi default untuk game baru"
      />

      <div className="space-y-4">
        <Card>
          <Field label="Starting points" hint="Modal awal tiap pemain.">
            <TextInput
              type="number"
              inputMode="numeric"
              min={1}
              value={startingPoints}
              onChange={(event) => {
                setStartingPoints(event.target.value);
                setSaved(false);
              }}
            />
          </Field>
        </Card>

        <Card>
          <h2 className="text-sm font-semibold">Rotasi pemain default</h2>
          <div className="mt-3 space-y-2">
            {rotationPolicies.map((policy) => (
              <ChoiceCard
                key={policy}
                title={rotationLabels[policy]}
                description={rotationDescriptions[policy]}
                selected={rotation === policy}
                onClick={() => {
                  setRotation(policy);
                  setSaved(false);
                }}
              />
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="text-sm font-semibold">Pembayaran Discard default</h2>
          <div className="mt-3 space-y-2">
            {discardSchemes.map((scheme) => (
              <ChoiceCard
                key={scheme}
                title={discardLabels[scheme]}
                description={discardDescriptions[scheme]}
                selected={discard === scheme}
                onClick={() => {
                  setDiscard(scheme);
                  setSaved(false);
                }}
              />
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted">
            Self Draw selalu dibagi rata ke tiga lawan.
          </p>
        </Card>

        {error ? (
          <p className="rounded-xl bg-[#fbecec] px-3 py-2 text-xs text-debit">
            {error}
          </p>
        ) : null}

        <Button className="w-full" size="lg" onClick={save}>
          {saved ? "Tersimpan" : "Simpan Pengaturan"}
        </Button>

        <Card>
          <h2 className="text-sm font-semibold">Akses</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Keluar akan mengunci aplikasi dengan PIN lagi. Data tetap tersimpan.
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-3"
            disabled={logoutLoading}
            onClick={logout}
          >
            <LogOut size={14} />
            {logoutLoading ? "Keluar…" : "Keluar"}
          </Button>
        </Card>

        <Card className="border-[#f0dcdc]">
          <h2 className="text-sm font-semibold text-debit">Hapus semua data</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">
            Semua game, pemain, dan riwayat akan dihapus permanen — dari
            perangkat ini
            {dbConfigured ? " dan dari server" : ""}.
          </p>
          <Button
            variant="danger"
            size="sm"
            className="mt-3"
            disabled={resetting}
            onClick={() => setConfirmReset(true)}
          >
            {resetting ? "Menghapus…" : "Reset Data"}
          </Button>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Hapus semua data?"
        description="Tindakan ini tidak bisa dibatalkan. Seluruh game dan riwayat di perangkat ini akan hilang."
        confirmLabel={resetting ? "Menghapus…" : "Ya, hapus semua"}
        destructive
        onConfirm={reset}
        onClose={() => setConfirmReset(false)}
      />
    </AppShell>
  );
}
