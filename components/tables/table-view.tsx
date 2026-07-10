"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useRealtimeSync } from "@/hooks/use-realtime-sync";
import { useSeatedPlayers } from "@/hooks/use-seated-players";
import { TableOval } from "@/components/tables/table-oval";
import { Skeleton } from "@/components/ui/skeleton";
import type { EventType, Player } from "@/types/player";

function groupByTable(players: Player[]): Map<string, Map<number, Player>> {
  const byTable = new Map<string, Map<number, Player>>();
  for (const player of players) {
    if (!player.tableNo || !player.seatNo) continue;
    if (!byTable.has(player.tableNo)) byTable.set(player.tableNo, new Map());
    byTable.get(player.tableNo)!.set(player.seatNo, player);
  }
  return byTable;
}

export function TableView({
  eventType,
  initialSeatedPlayers,
}: {
  eventType: EventType;
  initialSeatedPlayers: Player[];
}) {
  useRealtimeSync();
  const { data: seatedPlayers, isPending } = useSeatedPlayers(initialSeatedPlayers);

  const tables = seatedPlayers
    ? [...groupByTable(seatedPlayers).entries()]
        // Only tables with at least one player of this event — a table
        // occupied entirely by the other event isn't relevant here.
        .filter(([, seats]) => [...seats.values()].some((p) => p.eventType === eventType))
        .sort(([a], [b]) => a.localeCompare(b))
    : [];

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        ダッシュボードへ
      </Link>

      <div>
        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
          {eventType} EVENT — テーブル一覧
        </h1>
        <p className="text-sm text-muted-foreground">
          自イベントの着席状況をリアルタイムで表示します
        </p>
      </div>

      {isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      ) : tables.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          着席しているプレイヤーがいません
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map(([tableNo, seats]) => (
            <TableOval key={tableNo} tableNo={tableNo} seats={seats} eventType={eventType} />
          ))}
        </div>
      )}
    </div>
  );
}
