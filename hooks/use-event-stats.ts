"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { getEventStats } from "@/lib/players";
import { queryKeys } from "@/lib/query-keys";
import type { DashboardStats } from "@/types/player";

export function useEventStats(initialData?: DashboardStats) {
  return useQuery({
    queryKey: queryKeys.eventStats,
    queryFn: () => getEventStats(createClient()),
    initialData,
  });
}
