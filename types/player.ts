import type { EntryAction, EventType, PlayerStatus } from "@/types/database";

export type { EntryAction, EventType, PlayerStatus };

export const EVENT_TYPES: EventType[] = ["MAIN", "SIDE"];

export interface Player {
  id: string;
  gameId: string;
  eventType: EventType;
  entryCount: number;
  status: PlayerStatus;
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
