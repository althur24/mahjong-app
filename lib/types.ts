export type WinType = "discard" | "self_draw";

export type RotationPolicy = "sequential" | "winner_out" | "manual";

export type DiscardScheme = "full" | "half";

export type GamePlayer = {
  id: string;
  name: string;
};

export type PaymentLine = {
  fromId: string;
  toId: string;
  amount: number;
};

export type Round = {
  id: string;
  number: number;
  activePlayerIds: string[];
  winnerId: string;
  winType: WinType;
  discarderId?: string;
  totalPoints: number;
  lines: PaymentLine[];
  createdAt: number;
  voidedAt?: number;
};

export type Game = {
  id: string;
  name: string;
  status: "active" | "completed";
  startingPoints: number;
  rotationPolicy: RotationPolicy;
  discardScheme: DiscardScheme;
  players: GamePlayer[];
  queue: string[];
  currentPlayerIds: string[];
  nextPlayerIds: string[] | null;
  rounds: Round[];
  createdAt: number;
  endedAt?: number;
};

export type Settings = {
  startingPoints: number;
  rotationPolicy: RotationPolicy;
  discardScheme: DiscardScheme;
};

export type NewRoundInput = {
  winnerId: string;
  winType: WinType;
  discarderId?: string;
  totalPoints: number;
};

export type CreateGameInput = {
  name: string;
  playerNames: string[];
  startingPoints: number;
  rotationPolicy: RotationPolicy;
  discardScheme: DiscardScheme;
  firstPlayerIndexes: number[];
};
