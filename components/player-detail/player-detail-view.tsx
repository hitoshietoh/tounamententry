"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRealtimeSync } from "@/hooks/use-realtime-sync";
import { usePlayerDetail } from "@/hooks/use-player-detail";
import { PlayerInfo } from "@/components/player-detail/player-info";
import { HistoryTimeline } from "@/components/player-detail/history-timeline";
import { ActionButtons } from "@/components/player-detail/action-buttons";
import { Skeleton } from "@/components/ui/skeleton";
import type { PlayerWithHistory } from "@/types/player";

export function PlayerDetailView({
  id,
  initialData,
}: {
  id: string;
  initialData: PlayerWithHistory;
}) {
  useRealtimeSync();
  const { data: player, isPending } = usePlayerDetail(id, initialData);

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <Link
        href="/players"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        プレイヤー一覧へ
      </Link>

      {isPending || !player ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : (
        <>
          <PlayerInfo player={player} />
          <ActionButtons player={player} />
          <HistoryTimeline history={player.history} />
        </>
      )}
    </div>
  );
}
