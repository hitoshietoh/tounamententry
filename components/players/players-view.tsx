"use client";

import { useEffect, useState } from "react";
import { useRealtimeSync } from "@/hooks/use-realtime-sync";
import { usePlayers } from "@/hooks/use-players";
import { PlayerFilters } from "@/components/players/player-filters";
import { PlayersTable } from "@/components/players/players-table";
import { Skeleton } from "@/components/ui/skeleton";
import type { Player, PlayerListFilters } from "@/types/player";

const DEFAULT_FILTERS: PlayerListFilters = { search: "", eventType: "all", status: "all" };

export function PlayersView({ initialPlayers }: { initialPlayers: Player[] }) {
  useRealtimeSync();

  const [filters, setFilters] = useState<PlayerListFilters>(DEFAULT_FILTERS);
  const [debouncedFilters, setDebouncedFilters] = useState(filters);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedFilters(filters), 250);
    return () => clearTimeout(timer);
  }, [filters]);

  const isDefaultFilters =
    debouncedFilters.search === DEFAULT_FILTERS.search &&
    debouncedFilters.eventType === DEFAULT_FILTERS.eventType &&
    debouncedFilters.status === DEFAULT_FILTERS.status;

  const { data: players, isPending } = usePlayers(
    debouncedFilters,
    isDefaultFilters ? initialPlayers : undefined,
  );

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
          プレイヤー一覧
        </h1>
        <p className="text-sm text-muted-foreground">リアルタイムで更新されます</p>
      </div>

      <PlayerFilters filters={filters} onChange={setFilters} />

      {isPending || !players ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <PlayersTable players={players} />
      )}
    </div>
  );
}
