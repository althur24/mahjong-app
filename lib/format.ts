import type { DiscardScheme, RotationPolicy, WinType } from "./types";

const numberFormat = new Intl.NumberFormat("id-ID");

export function fmtNumber(value: number): string {
  return numberFormat.format(value);
}

export function signedNumber(value: number): string {
  return value > 0 ? `+${numberFormat.format(value)}` : numberFormat.format(value);
}

export function winTypeLabel(type: WinType): string {
  return type === "self_draw" ? "Self Draw" : "Discard";
}

export const rotationLabels: Record<RotationPolicy, string> = {
  sequential: "Sequential",
  winner_out: "Winner Out",
  manual: "Manual",
};

export const rotationDescriptions: Record<RotationPolicy, string> = {
  sequential: "Pemain yang sudah main turun bergiliran, yang menunggu masuk sesuai urutan.",
  winner_out: "Pemenang keluar dan digantikan pemain yang menunggu.",
  manual: "Kamu memilih sendiri empat pemain tiap round.",
};

export const discardLabels: Record<DiscardScheme, string> = {
  full: "Pembuang bayar semua",
  half: "Pembuang bayar separuh",
};

export const discardDescriptions: Record<DiscardScheme, string> = {
  full: "Hanya pemain yang membuang yang membayar penuh ke pemenang.",
  half: "Pembuang membayar separuh, dua pemain lain membagi sisanya.",
};

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function defaultGameName(): string {
  return `Meja ${new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
  })}`;
}
