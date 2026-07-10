"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { SeatMoveDialog } from "@/components/seat-move-dialog";
import {
  useBustPlayer,
  useDeletePlayer,
  useReentryPlayer,
} from "@/hooks/use-player-mutations";
import type { Player } from "@/types/player";

type PendingAction = "bust" | "reentry" | "delete" | null;

export function ActionButtons({ player }: { player: Player }) {
  const router = useRouter();
  const [pending, setPending] = useState<PendingAction>(null);
  const [seatMoveOpen, setSeatMoveOpen] = useState(false);

  const bustPlayer = useBustPlayer();
  const reentryPlayer = useReentryPlayer();
  const deletePlayer = useDeletePlayer();

  function handleConfirm() {
    if (pending === "bust") {
      bustPlayer.mutate(player.id, {
        onSuccess: () => {
          toast.success("シートアウトにしました");
          setPending(null);
        },
        onError: () => toast.error("シートアウト処理に失敗しました"),
      });
    } else if (pending === "reentry") {
      reentryPlayer.mutate({ playerId: player.id }, {
        onSuccess: () => {
          toast.success("リエントリーしました");
          setPending(null);
        },
        onError: () => toast.error("リエントリー処理に失敗しました"),
      });
    } else if (pending === "delete") {
      deletePlayer.mutate(player.id, {
        onSuccess: () => {
          toast.success("削除しました");
          router.push("/players");
        },
        onError: () => toast.error("削除に失敗しました"),
      });
    }
  }

  const isLoading = bustPlayer.isPending || reentryPlayer.isPending || deletePlayer.isPending;

  return (
    <>
      <div className="flex flex-col gap-2 sm:flex-row">
        {player.status === "active" ? (
          <>
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setSeatMoveOpen(true)}
            >
              シート移動
            </Button>
            <Button
              variant="destructive"
              className="flex-1 rounded-xl"
              onClick={() => setPending("bust")}
            >
              シートアウト
            </Button>
          </>
        ) : (
          <Button
            variant="default"
            className="flex-1 rounded-xl"
            onClick={() => setPending("reentry")}
          >
            リエントリー
          </Button>
        )}
        <Button
          variant="outline"
          className="flex-1 rounded-xl text-destructive hover:text-destructive"
          onClick={() => setPending("delete")}
        >
          削除
        </Button>
      </div>

      <SeatMoveDialog
        player={seatMoveOpen ? player : null}
        onOpenChange={setSeatMoveOpen}
      />

      <ConfirmDialog
        open={pending === "bust"}
        onOpenChange={(open) => !open && setPending(null)}
        title="このプレイヤーをシートアウトしますか？"
        destructive
        isLoading={isLoading}
        onConfirm={handleConfirm}
      />
      <ConfirmDialog
        open={pending === "reentry"}
        onOpenChange={(open) => !open && setPending(null)}
        title="リエントリーしますか？"
        isLoading={isLoading}
        onConfirm={handleConfirm}
      />
      <ConfirmDialog
        open={pending === "delete"}
        onOpenChange={(open) => !open && setPending(null)}
        title="このプレイヤーを削除しますか？"
        description="履歴も含めて完全に削除されます。この操作は取り消せません。"
        confirmLabel="削除する"
        destructive
        isLoading={isLoading}
        onConfirm={handleConfirm}
      />
    </>
  );
}
