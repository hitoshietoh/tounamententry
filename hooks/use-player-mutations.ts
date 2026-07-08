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
    mutationFn: (playerId: string) => confirmReentry(createClient(), playerId),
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
