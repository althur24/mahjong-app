import type {
  DiscardScheme,
  Game,
  GamePlayer,
  PaymentLine,
  RotationPolicy,
  Round,
  WinType,
} from "./types";

export type GameRow = {
  id: string;
  name: string;
  status: "active" | "completed";
  starting_points: number;
  state: Record<string, unknown>;
  updated_at?: string;
};

export type ParsedGame =
  | { ok: true; game: Game }
  | { ok: false; error: string };

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ROTATION_POLICIES: RotationPolicy[] = [
  "sequential",
  "winner_out",
  "manual",
];
const DISCARD_SCHEMES: DiscardScheme[] = ["full", "half"];
const WIN_TYPES: WinType[] = ["discard", "self_draw"];

function isInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function isNonEmptyString(value: unknown, max = 200): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max;
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

export function parseGame(input: unknown): ParsedGame {
  if (typeof input !== "object" || input === null) {
    return { ok: false, error: "Data game harus berupa objek." };
  }

  const raw = input as Record<string, unknown>;

  if (!isUuid(raw.id)) {
    return { ok: false, error: "ID game tidak valid." };
  }
  if (!isNonEmptyString(raw.name, 80)) {
    return { ok: false, error: "Nama game tidak valid." };
  }
  if (raw.status !== "active" && raw.status !== "completed") {
    return { ok: false, error: "Status game tidak valid." };
  }
  if (!isInt(raw.startingPoints) || (raw.startingPoints as number) <= 0) {
    return { ok: false, error: "Starting points tidak valid." };
  }
  if (!isInt(raw.createdAt)) {
    return { ok: false, error: "Waktu pembuatan game tidak valid." };
  }
  if (raw.endedAt !== undefined && !isInt(raw.endedAt)) {
    return { ok: false, error: "Waktu selesai game tidak valid." };
  }
  if (!ROTATION_POLICIES.includes(raw.rotationPolicy as RotationPolicy)) {
    return { ok: false, error: "Kebijakan rotasi tidak valid." };
  }
  if (!DISCARD_SCHEMES.includes(raw.discardScheme as DiscardScheme)) {
    return { ok: false, error: "Skema discard tidak valid." };
  }

  const playersResult = parsePlayers(raw.players);
  if (!playersResult.ok) return playersResult;
  const players = playersResult.players;
  const playerIds = new Set(players.map((player) => player.id));

  const queue = parseIdList(raw.queue, playerIds, "urutan rotasi", true);
  if (!queue.ok) return queue;

  const currentPlayerIds = parseIdList(
    raw.currentPlayerIds,
    playerIds,
    "pemain aktif",
    false,
  );
  if (!currentPlayerIds.ok) return currentPlayerIds;
  if (currentPlayerIds.ids.length !== 4) {
    return { ok: false, error: "Round harus memiliki tepat 4 pemain aktif." };
  }

  let nextPlayerIds: string[] | null = null;
  if (raw.nextPlayerIds !== null && raw.nextPlayerIds !== undefined) {
    const next = parseIdList(
      raw.nextPlayerIds,
      playerIds,
      "pemain round berikutnya",
      false,
    );
    if (!next.ok) return next;
    if (next.ids.length !== 4) {
      return {
        ok: false,
        error: "Pemain round berikutnya harus berjumlah 4.",
      };
    }
    nextPlayerIds = next.ids;
  }

  const roundsResult = parseRounds(raw.rounds, playerIds);
  if (!roundsResult.ok) return roundsResult;

  const game: Game = {
    id: raw.id,
    name: raw.name.trim(),
    status: raw.status,
    startingPoints: raw.startingPoints as number,
    rotationPolicy: raw.rotationPolicy as RotationPolicy,
    discardScheme: raw.discardScheme as DiscardScheme,
    players,
    queue: queue.ids,
    currentPlayerIds: currentPlayerIds.ids,
    nextPlayerIds,
    rounds: roundsResult.rounds,
    createdAt: raw.createdAt as number,
    endedAt: raw.endedAt as number | undefined,
  };

  return { ok: true, game };
}

function parsePlayers(
  value: unknown,
):
  | { ok: true; players: GamePlayer[] }
  | { ok: false; error: string } {
  if (!Array.isArray(value) || value.length < 4 || value.length > 16) {
    return {
      ok: false,
      error: "Jumlah pemain harus antara 4 dan 16.",
    };
  }

  const players: GamePlayer[] = [];
  const ids = new Set<string>();
  const names = new Set<string>();

  for (const item of value) {
    if (typeof item !== "object" || item === null) {
      return { ok: false, error: "Data pemain tidak valid." };
    }
    const player = item as Record<string, unknown>;
    if (!isUuid(player.id)) {
      return { ok: false, error: "ID pemain tidak valid." };
    }
    if (!isNonEmptyString(player.name, 24)) {
      return { ok: false, error: "Nama pemain tidak valid." };
    }
    if (ids.has(player.id)) {
      return { ok: false, error: "Ada ID pemain yang duplikat." };
    }
    const normalized = player.name.trim().toLowerCase();
    if (names.has(normalized)) {
      return { ok: false, error: "Ada nama pemain yang duplikat." };
    }
    ids.add(player.id);
    names.add(normalized);
    players.push({ id: player.id, name: player.name.trim() });
  }

  return { ok: true, players };
}

function parseIdList(
  value: unknown,
  playerIds: Set<string>,
  label: string,
  allowEmpty: boolean,
):
  | { ok: true; ids: string[] }
  | { ok: false; error: string } {
  if (!Array.isArray(value)) {
    return { ok: false, error: `Daftar ${label} tidak valid.` };
  }
  if (!allowEmpty && value.length === 0) {
    return { ok: false, error: `Daftar ${label} tidak boleh kosong.` };
  }
  const ids: string[] = [];
  const seen = new Set<string>();
  for (const id of value) {
    if (typeof id !== "string" || !playerIds.has(id)) {
      return { ok: false, error: `Daftar ${label} berisi pemain asing.` };
    }
    if (seen.has(id)) {
      return { ok: false, error: `Daftar ${label} berisi pemain ganda.` };
    }
    seen.add(id);
    ids.push(id);
  }
  return { ok: true, ids };
}

function parseRounds(
  value: unknown,
  playerIds: Set<string>,
):
  | { ok: true; rounds: Round[] }
  | { ok: false; error: string } {
  if (!Array.isArray(value) || value.length > 2000) {
    return { ok: false, error: "Daftar round tidak valid." };
  }

  const rounds: Round[] = [];
  for (const item of value) {
    const parsed = parseRound(item, playerIds, rounds.length + 1);
    if (!parsed.ok) return parsed;
    rounds.push(parsed.round);
  }

  return { ok: true, rounds };
}

function parseRound(
  value: unknown,
  playerIds: Set<string>,
  index: number,
):
  | { ok: true; round: Round }
  | { ok: false; error: string } {
  const label = `Round ke-${index}`;
  if (typeof value !== "object" || value === null) {
    return { ok: false, error: `${label} tidak valid.` };
  }
  const raw = value as Record<string, unknown>;

  if (!isUuid(raw.id)) {
    return { ok: false, error: `${label}: ID tidak valid.` };
  }
  if (!isInt(raw.number) || (raw.number as number) <= 0) {
    return { ok: false, error: `${label}: nomor tidak valid.` };
  }
  const active = parseIdList(
    raw.activePlayerIds,
    playerIds,
    "pemain aktif round",
    false,
  );
  if (!active.ok) return { ok: false, error: `${label}: ${active.error}` };
  if (active.ids.length !== 4) {
    return { ok: false, error: `${label} harus memiliki tepat 4 pemain.` };
  }
  if (typeof raw.winnerId !== "string" || !active.ids.includes(raw.winnerId)) {
    return { ok: false, error: `${label}: pemenang harus pemain aktif.` };
  }
  if (!WIN_TYPES.includes(raw.winType as WinType)) {
    return { ok: false, error: `${label}: jenis kemenangan tidak valid.` };
  }
  if (!isInt(raw.totalPoints) || (raw.totalPoints as number) <= 0) {
    return { ok: false, error: `${label}: total poin tidak valid.` };
  }
  if (!isInt(raw.createdAt)) {
    return { ok: false, error: `${label}: waktu tidak valid.` };
  }
  if (raw.voidedAt !== undefined && !isInt(raw.voidedAt)) {
    return { ok: false, error: `${label}: waktu pembatalan tidak valid.` };
  }

  let discarderId: string | undefined;
  if (raw.winType === "discard") {
    if (
      typeof raw.discarderId !== "string" ||
      !active.ids.includes(raw.discarderId) ||
      raw.discarderId === raw.winnerId
    ) {
      return { ok: false, error: `${label}: pembuang tidak valid.` };
    }
    discarderId = raw.discarderId;
  }

  const linesResult = parseLines(raw.lines, active.ids, raw.winnerId);
  if (!linesResult.ok) {
    return { ok: false, error: `${label}: ${linesResult.error}` };
  }

  const totalPoints = raw.totalPoints as number;
  const totalDebits = linesResult.lines.reduce(
    (sum, line) => sum + line.amount,
    0,
  );
  const winnerCredits = linesResult.lines.reduce(
    (sum, line) => sum + (line.toId === raw.winnerId ? line.amount : 0),
    0,
  );

  if (totalDebits !== totalPoints || winnerCredits !== totalPoints) {
    return {
      ok: false,
      error: `${label}: total pembayaran tidak seimbang dengan poin pemenang.`,
    };
  }

  return {
    ok: true,
    round: {
      id: raw.id,
      number: raw.number as number,
      activePlayerIds: active.ids,
      winnerId: raw.winnerId,
      winType: raw.winType as WinType,
      discarderId,
      totalPoints,
      lines: linesResult.lines,
      createdAt: raw.createdAt as number,
      voidedAt: raw.voidedAt as number | undefined,
    },
  };
}

function parseLines(
  value: unknown,
  activeIds: string[],
  winnerId: string,
):
  | { ok: true; lines: PaymentLine[] }
  | { ok: false; error: string } {
  if (!Array.isArray(value) || value.length === 0 || value.length > 12) {
    return { ok: false, error: "rincian pembayaran tidak valid." };
  }

  const lines: PaymentLine[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) {
      return { ok: false, error: "rincian pembayaran tidak valid." };
    }
    const line = item as Record<string, unknown>;
    if (
      typeof line.fromId !== "string" ||
      typeof line.toId !== "string" ||
      !activeIds.includes(line.fromId) ||
      line.toId !== winnerId ||
      line.fromId === line.toId ||
      !isInt(line.amount) ||
      (line.amount as number) <= 0
    ) {
      return { ok: false, error: "rincian pembayaran tidak valid." };
    }
    lines.push({
      fromId: line.fromId,
      toId: line.toId,
      amount: line.amount as number,
    });
  }

  const payers = new Set(lines.map((line) => line.fromId));
  if (payers.size !== lines.length) {
    return { ok: false, error: "ada pembayar yang tercatat dua kali." };
  }

  return { ok: true, lines };
}

export function toRow(game: Game): GameRow {
  return {
    id: game.id,
    name: game.name,
    status: game.status,
    starting_points: game.startingPoints,
    state: {
      rotationPolicy: game.rotationPolicy,
      discardScheme: game.discardScheme,
      players: game.players,
      queue: game.queue,
      currentPlayerIds: game.currentPlayerIds,
      nextPlayerIds: game.nextPlayerIds,
      rounds: game.rounds,
      createdAt: game.createdAt,
      endedAt: game.endedAt,
    },
  };
}

export function fromRow(row: GameRow): Game {
  const state = row.state as Partial<Game>;
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    startingPoints: row.starting_points,
    rotationPolicy: state.rotationPolicy as Game["rotationPolicy"],
    discardScheme: state.discardScheme as Game["discardScheme"],
    players: state.players ?? [],
    queue: state.queue ?? [],
    currentPlayerIds: state.currentPlayerIds ?? [],
    nextPlayerIds: state.nextPlayerIds ?? null,
    rounds: state.rounds ?? [],
    createdAt: state.createdAt ?? 0,
    endedAt: state.endedAt,
  };
}
