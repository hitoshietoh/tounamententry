"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { getSeatedPlayers } from "@/lib/players";
import type { Player } from "@/types/player";

export function useSeatedPlayers(initialData?: Player[]) {
  return useQuery({
    queryKey: ["seated-players"],
    queryFn: () => getSeatedPlayers(createClient()),
    initialData,
  });
}
