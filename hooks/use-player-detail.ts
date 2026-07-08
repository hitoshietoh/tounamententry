"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { getPlayerWithHistory } from "@/lib/players";
import { queryKeys } from "@/lib/query-keys";
import type { PlayerWithHistory } from "@/types/player";

export function usePlayerDetail(id: string, initialData?: PlayerWithHistory | null) {
  return useQuery({
    queryKey: queryKeys.playerDetail(id),
    queryFn: () => getPlayerWithHistory(createClient(), id),
    initialData,
  });
}
