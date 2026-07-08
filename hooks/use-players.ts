"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { listPlayers } from "@/lib/players";
import { queryKeys } from "@/lib/query-keys";
import type { Player, PlayerListFilters } from "@/types/player";

export function usePlayers(filters: PlayerListFilters, initialData?: Player[]) {
  return useQuery({
    queryKey: queryKeys.players(filters),
    queryFn: () => listPlayers(createClient(), filters),
    initialData,
  });
}
