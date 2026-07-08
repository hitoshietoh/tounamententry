import type { EventType, PlayerListStatusFilter } from "@/types/player";

export const queryKeys = {
  eventStats: ["event-stats"] as const,
  players: (filters?: {
    search?: string;
    eventType?: EventType | "all";
    status?: PlayerListStatusFilter;
  }) => ["players", filters ?? {}] as const,
  playerDetail: (id: string) => ["player", id] as const,
};
