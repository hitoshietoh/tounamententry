"use client";

import { useEventStats } from "@/hooks/use-event-stats";
import { useRealtimeSync } from "@/hooks/use-realtime-sync";
import { EventStatsCard } from "@/components/dashboard/event-stats-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardStats } from "@/types/player";

export function DashboardView({ initialStats }: { initialStats: DashboardStats }) {
  useRealtimeSync();
  const { data: stats, isPending } = useEventStats(initialStats);

  if (isPending || !stats) {
    return (
      <div className="grid gap-4 p-4 sm:p-6 md:grid-cols-2 xl:grid-cols-3">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-40 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
          ダッシュボード
        </h1>
        <p className="text-sm text-muted-foreground">
          リアルタイムで更新されます
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <EventStatsCard
          title="MAIN EVENT"
          totalEntries={stats.byEvent.MAIN.totalEntries}
          remaining={stats.byEvent.MAIN.remaining}
          busted={stats.byEvent.MAIN.busted}
          href="/tables/MAIN"
        />
        <EventStatsCard
          title="SIDE EVENT"
          totalEntries={stats.byEvent.SIDE.totalEntries}
          remaining={stats.byEvent.SIDE.remaining}
          busted={stats.byEvent.SIDE.busted}
          href="/tables/SIDE"
        />
      </div>

      <EventStatsCard
        title="全イベント"
        totalEntries={stats.all.totalEntries}
        remaining={stats.all.remaining}
        busted={stats.all.busted}
        highlight
      />
    </div>
  );
}
