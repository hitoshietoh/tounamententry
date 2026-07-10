"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import { bustPlayer, confirmReentry, deletePlayer, restorePlayer } from "@/lib/players";
import { queryKeys } from "@/lib/query-keys";

function useInvalidateAfterPlayerChange() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.eventStats });
    queryClient.invalidateQueries({ queryKey: ["players"] });
    queryClient.invalidateQueries({ queryKey: ["player"] });
    queryClient.invalidateQueries({ queryKey: ["occupied-seats"] });
    queryClient.invalidateQueries({ queryKey: ["seated-players"] });
  };
}

export function useBustPlayer() {
  const invalidate = useInvalidateAfterPlayerChange();
  return useMutation({
    mutationFn: (playerId: string) => bustPlayer(createClient(), playerId),
    onSuccess: invalidate,
  });
}

export function useReentryPlayer() {
  const invalidate = useInvalidateAfterPlayerChange();
  return useMutation({
    mutationFn: (input: {
      playerId: string;
      tableNo?: string | null;
      seatNo?: number | null;
    }) =>
      confirmReentry(
        createClient(),
        input.playerId,
        input.tableNo !== undefined ? { tableNo: input.tableNo, seatNo: input.seatNo ?? null } : undefined,
      ),
    onSuccess: invalidate,
  });
}

export function useRestorePlayer() {
  const invalidate = useInvalidateAfterPlayerChange();
  return useMutation({
    mutationFn: (playerId: string) => restorePlayer(createClient(), playerId),
    onSuccess: invalidate,
  });
}

export function useDeletePlayer() {
  const invalidate = useInvalidateAfterPlayerChange();
  return useMutation({
    mutationFn: (playerId: string) => deletePlayer(createClient(), playerId),
    onSuccess: invalidate,
  });
}
