"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { getOccupiedSeats } from "@/lib/players";

export function useOccupiedSeats(excludePlayerId?: string) {
  return useQuery({
    queryKey: ["occupied-seats", excludePlayerId ?? null],
    queryFn: () => getOccupiedSeats(createClient(), { excludePlayerId }),
  });
}
