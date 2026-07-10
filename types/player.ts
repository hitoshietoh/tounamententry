import type { EntryAction, EventType, PlayerStatus } from "@/types/database";

export type { EntryAction, EventType, PlayerStatus };

export const EVENT_TYPES: EventType[] = ["MAIN", "SIDE"];

export const TABLE_LETTERS: string[] = Array.from({ length: 26 }, (_, i) =>
  String.fromCharCode(65 + i),
);
export const SEAT_NUMBERS: number[] = Array.from({ length: 9 }, (_, i) => i + 1);

export interface Seat {
  tableNo: string;
  seatNo: number;
}

export interface OccupiedSeat extends Seat {
  eventType: EventType;
}

export interface Player {
  id: string;
  gameId: string;
  eventType: EventType;
  entryCount: number;
  status: PlayerStatus;
  tableNo: string | null;
  seatNo: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface EntryLog {
  id: string;
  playerId: string;
  action: EntryAction;
  createdAt: string;
}

export interface PlayerWithHistory extends Player {
  history: EntryLog[];
}

export interface EventStats {
  eventType: EventType;
  totalEntries: number;
  remaining: number;
  busted: number;
}

export interface AllEventsStats {
  totalEntries: number;
  remaining: number;
  busted: number;
}

export interface DashboardStats {
  byEvent: Record<EventType, EventStats>;
  all: AllEventsStats;
}

export type PlayerListStatusFilter = "all" | "active" | "busted";

export interface PlayerListFilters {
  search?: string;
  eventType?: EventType | "all";
  status?: PlayerListStatusFilter;
}

/** Result of a registration attempt from the entry screen. */
export type RegisterResult =
  | { kind: "created"; player: Player }
  | { kind: "already_active"; player: Player }
  | { kind: "busted_needs_confirmation"; player: Player };
