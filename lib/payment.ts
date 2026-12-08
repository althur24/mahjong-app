import type { DiscardScheme, PaymentLine, WinType } from "./types";

export type PaymentInput = {
  activePlayerIds: string[];
  winnerId: string;
  winType: WinType;
  discarderId?: string;
  totalPoints: number;
  discardScheme: DiscardScheme;
};

export type PaymentResult =
  | {
      ok: true;
      lines: PaymentLine[];
      winnerTotal: number;
      totalDebits: number;
      totalCredits: number;
      balanced: boolean;
    }
  | { ok: false; error: string };

export function calculatePayment(input: PaymentInput): PaymentResult {
  const {
    activePlayerIds,
    winnerId,
    winType,
    discarderId,
    totalPoints,
    discardScheme,
  } = input;

  if (
    activePlayerIds.length !== 4 ||
    new Set(activePlayerIds).size !== activePlayerIds.length
  ) {
    return { ok: false, error: "Round harus berisi tepat 4 pemain aktif." };
  }

  if (!Number.isInteger(totalPoints) || totalPoints <= 0) {
    return { ok: false, error: "Total poin harus bilangan bulat lebih dari 0." };
  }

  if (!activePlayerIds.includes(winnerId)) {
    return { ok: false, error: "Pemenang harus salah satu pemain aktif." };
  }

  if (winType === "discard") {
    if (!discarderId) {
      return { ok: false, error: "Pilih pemain yang membuang kartu." };
    }
    if (discarderId === winnerId) {
      return {
        ok: false,
        error: "Pembuang tidak boleh sama dengan pemenang.",
      };
    }
    if (!activePlayerIds.includes(discarderId)) {
      return {
        ok: false,
        error: "Pembuang harus salah satu pemain aktif.",
      };
    }
  }

  const lines =
    winType === "self_draw"
      ? selfDrawLines(activePlayerIds, winnerId, totalPoints)
      : discardLines(
          activePlayerIds,
          winnerId,
          discarderId as string,
          totalPoints,
          discardScheme,
        );

  const totalDebits = lines.reduce((sum, line) => sum + line.amount, 0);
  const totalCredits = lines.reduce((sum, line) => sum + line.amount, 0);
  const winnerTotal = lines.reduce(
    (sum, line) => sum + (line.toId === winnerId ? line.amount : 0),
    0,
  );

  return {
    ok: true,
    lines,
    winnerTotal,
    totalDebits,
    totalCredits,
    balanced:
      totalDebits === totalCredits && winnerTotal === totalCredits,
  };
}

function selfDrawLines(
  activePlayerIds: string[],
  winnerId: string,
  totalPoints: number,
): PaymentLine[] {
  const payers = activePlayerIds.filter((id) => id !== winnerId);
  const base = Math.floor(totalPoints / payers.length);
  const remainder = totalPoints % payers.length;

  return payers
    .map((fromId, index) => ({
      fromId,
      toId: winnerId,
      amount: base + (index < remainder ? 1 : 0),
    }))
    .filter((line) => line.amount > 0);
}

function discardLines(
  activePlayerIds: string[],
  winnerId: string,
  discarderId: string,
  totalPoints: number,
  scheme: DiscardScheme,
): PaymentLine[] {
  if (scheme === "full") {
    return [{ fromId: discarderId, toId: winnerId, amount: totalPoints }];
  }

  const discarderShare = Math.ceil(totalPoints / 2);
  const remaining = totalPoints - discarderShare;
  const others = activePlayerIds.filter(
    (id) => id !== winnerId && id !== discarderId,
  );
  const firstShare = Math.ceil(remaining / 2);
  const secondShare = remaining - firstShare;

  const lines: PaymentLine[] = [
    { fromId: discarderId, toId: winnerId, amount: discarderShare },
  ];
  if (firstShare > 0) {
    lines.push({ fromId: others[0], toId: winnerId, amount: firstShare });
  }
  if (secondShare > 0) {
    lines.push({ fromId: others[1], toId: winnerId, amount: secondShare });
  }
  return lines;
}
