"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { registerOrCheckPlayer } from "@/lib/players";
import { queryKeys } from "@/lib/query-keys";
import type { EventType } from "@/types/player";

export function useRegisterPlayer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      gameId: string;
      eventType: EventType;
      tableNo?: string | null;
      seatNo?: number | null;
    }) => registerOrCheckPlayer(createClient(), input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.eventStats });
      queryClient.invalidateQueries({ queryKey: ["players"] });
    },
  });
}
