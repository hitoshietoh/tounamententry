"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { updatePlayerSeat } from "@/lib/players";

export function useUpdateSeat() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      playerId,
      tableNo,
      seatNo,
    }: {
      playerId: string;
      tableNo: string | null;
      seatNo: number | null;
    }) => updatePlayerSeat(createClient(), playerId, { tableNo, seatNo }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["players"] });
      queryClient.invalidateQueries({ queryKey: ["player"] });
      queryClient.invalidateQueries({ queryKey: ["occupied-seats"] });
      queryClient.invalidateQueries({ queryKey: ["seated-players"] });
    },
  });
}
