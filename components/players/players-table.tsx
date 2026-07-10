"use client";

import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/players/status-badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SeatMoveDialog } from "@/components/seat-move-dialog";
import { useBustPlayer, useRestorePlayer } from "@/hooks/use-player-mutations";
import type { Player } from "@/types/player";

export function PlayersTable({ players }: { players: Player[] }) {
  const [bustTarget, setBustTarget] = useState<Player | null>(null);
  const [seatTarget, setSeatTarget] = useState<Player | null>(null);
  const bustPlayer = useBustPlayer();
  const restorePlayer = useRestorePlayer();

  function handleConfirmBust() {
    if (!bustTarget) return;
    bustPlayer.mutate(bustTarget.id, {
      onSuccess: () => {
        toast.success(`${bustTarget.gameId} をシートアウトにしました`);
        setBustTarget(null);
      },
      onError: () => toast.error("シートアウト処理に失敗しました"),
    });
  }

  function handleRestore(player: Player) {
    restorePlayer.mutate(player.id, {
      onSuccess: () => toast.success(`${player.gameId} を復帰させました`),
      onError: () => toast.error("復帰処理に失敗しました"),
    });
  }

  if (players.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
        該当するプレイヤーがいません
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID</TableHead>
            <TableHead>イベント</TableHead>
            <TableHead>Entry</TableHead>
            <TableHead>座席</TableHead>
            <TableHead>状態</TableHead>
            <TableHead>最終更新</TableHead>
            <TableHead className="text-right">操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {players.map((player) => (
            <TableRow key={player.id}>
              <TableCell className="font-mono tabular-nums">{player.gameId}</TableCell>
              <TableCell>{player.eventType}</TableCell>
              <TableCell className="tabular-nums">{player.entryCount}回</TableCell>
              <TableCell className="font-mono text-muted-foreground">
                {player.tableNo && player.seatNo ? `${player.tableNo}-${player.seatNo}` : "-"}
              </TableCell>
              <TableCell>
                <StatusBadge status={player.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {format(new Date(player.updatedAt), "HH:mm")}
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-lg"
                    nativeButton={false}
                    render={<Link href={`/players/${player.id}`} />}
                  >
                    詳細
                  </Button>
                  {player.status === "active" ? (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => setSeatTarget(player)}
                      >
                        シート移動
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        className="rounded-lg"
                        onClick={() => setBustTarget(player)}
                      >
                        シートアウト
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="secondary"
                      size="sm"
                      className="rounded-lg"
                      disabled={restorePlayer.isPending}
                      onClick={() => handleRestore(player)}
                    >
                      復帰
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <SeatMoveDialog
        player={seatTarget}
        onOpenChange={(open) => !open && setSeatTarget(null)}
      />

      <ConfirmDialog
        open={bustTarget !== null}
        onOpenChange={(open) => !open && setBustTarget(null)}
        title="このプレイヤーをシートアウトしますか？"
        description={bustTarget ? `ID: ${bustTarget.gameId} (${bustTarget.eventType})` : undefined}
        confirmLabel="実行"
        destructive
        isLoading={bustPlayer.isPending}
        onConfirm={handleConfirmBust}
      />
    </div>
  );
}
