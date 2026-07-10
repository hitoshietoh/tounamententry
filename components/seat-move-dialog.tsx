"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SeatSelector } from "@/components/entry/seat-selector";
import { useOccupiedSeats } from "@/hooks/use-occupied-seats";
import { useUpdateSeat } from "@/hooks/use-update-seat";
import { SeatTakenError } from "@/lib/players";
import type { Player } from "@/types/player";

export function SeatMoveDialog({
  player,
  onOpenChange,
}: {
  player: Player | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={player !== null} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl">
        <DialogHeader>
          <DialogTitle>シートを変更</DialogTitle>
          {player && (
            <DialogDescription>
              ID: {player.gameId} ({player.eventType})
            </DialogDescription>
          )}
        </DialogHeader>
        {player && (
          <SeatMoveForm
            key={player.id}
            player={player}
            onClose={() => onOpenChange(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function SeatMoveForm({ player, onClose }: { player: Player; onClose: () => void }) {
  const [draft, setDraft] = useState({ tableNo: player.tableNo, seatNo: player.seatNo });
  const { data: occupiedSeats = [] } = useOccupiedSeats(player.id);
  const updateSeat = useUpdateSeat();

  function handleSave() {
    updateSeat.mutate(
      { playerId: player.id, tableNo: draft.tableNo, seatNo: draft.seatNo },
      {
        onSuccess: () => {
          toast.success("シートを更新しました");
          onClose();
        },
        onError: (error) => {
          toast.error(error instanceof SeatTakenError ? error.message : "シートの更新に失敗しました");
        },
      },
    );
  }

  return (
    <>
      <SeatSelector
        tableNo={draft.tableNo}
        seatNo={draft.seatNo}
        occupiedSeats={occupiedSeats}
        onChange={setDraft}
      />

      <DialogFooter className="gap-2 sm:gap-2">
        <Button variant="outline" className="rounded-xl" onClick={onClose}>
          キャンセル
        </Button>
        <Button className="rounded-xl" onClick={handleSave} disabled={updateSeat.isPending}>
          保存
        </Button>
      </DialogFooter>
    </>
  );
}
