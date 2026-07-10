"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { queryKeys } from "@/lib/query-keys";

/**
 * Subscribes to players/entry_logs changes via Supabase Realtime and
 * invalidates the relevant TanStack Query caches so every open tab/device
 * reflects new entries, bust-outs, and re-entries without a manual reload.
 */
export function useRealtimeSync() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("players-and-logs")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "players" },
        () => {
          queryClient.invalidateQueries({ queryKey: queryKeys.eventStats });
          queryClient.invalidateQueries({ queryKey: ["players"] });
          queryClient.invalidateQueries({ queryKey: ["player"] });
          queryClient.invalidateQueries({ queryKey: ["occupied-seats"] });
          queryClient.invalidateQueries({ queryKey: ["seated-players"] });
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "entry_logs" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["player"] });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}
