"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextInput } from "@/components/ui/form";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginShell />}>
      <LoginShell>
        <LoginForm />
      </LoginShell>
    </Suspense>
  );
}

function LoginShell({ children }: { children?: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-6">
      <div className="flex flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-soft text-primary">
          <KeyRound size={24} />
        </span>
        <h1 className="mt-4 text-xl font-bold tracking-tight">Mahjong Score</h1>
        <p className="mt-1 text-sm text-muted">
          Masukkan PIN untuk membuka pencatat skor.
        </p>
      </div>
      {children}
      <p className="mt-8 text-center text-[11px] text-muted">
        Data tersimpan di server. Kamu bisa melanjutkan dari perangkat mana pun.
      </p>
    </main>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const nextParam = searchParams.get("next");
  const destination =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/";

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    if (!pin.trim()) {
      setError("PIN belum diisi.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pin.trim() }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;

      if (!response.ok) {
        setError(
          data?.error ??
            (response.status === 429
              ? "Terlalu banyak percobaan. Coba lagi nanti."
              : "Tidak bisa masuk. Coba lagi."),
        );
        setPin("");
        return;
      }

      router.replace(destination);
      router.refresh();
    } catch {
      setError("Tidak bisa menghubungi server. Periksa koneksi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-8">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium">PIN</span>
        <TextInput
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          autoFocus
          value={pin}
          onChange={(event) => {
            setPin(event.target.value);
            setError(null);
          }}
          placeholder="•••••"
          className="h-12 text-center text-lg tracking-[0.35em]"
          maxLength={12}
        />
      </label>

      {error ? (
        <p className="mt-3 rounded-xl bg-[#fbecec] px-3 py-2 text-xs text-debit">
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="mt-4 w-full" disabled={loading}>
        {loading ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Memeriksa…
          </>
        ) : (
          "Masuk"
        )}
      </Button>
    </form>
  );
}
