"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SeatSelector } from "@/components/entry/seat-selector";
import { useOccupiedSeats } from "@/hooks/use-occupied-seats";
import { useUpdateSeat } from "@/hooks/use-update-seat";
import { SeatAssignmentError } from "@/lib/players";
import type { Player } from "@/types/player";

export function SeatEditor({ player }: { player: Player }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ tableNo: player.tableNo, seatNo: player.seatNo });
  const { data: occupiedSeats = [] } = useOccupiedSeats(player.id);
  const updateSeat = useUpdateSeat();

  function handleOpenChange(next: boolean) {
    if (next) {
      setDraft({ tableNo: player.tableNo, seatNo: player.seatNo });
    }
    setOpen(next);
  }

  function handleSave() {
    updateSeat.mutate(
      { playerId: player.id, tableNo: draft.tableNo, seatNo: draft.seatNo },
      {
        onSuccess: () => {
          toast.success("シートを更新しました");
          setOpen(false);
        },
        onError: (error) => {
          toast.error(
            error instanceof SeatAssignmentError ? error.message : "シートの更新に失敗しました",
          );
        },
      },
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => handleOpenChange(true)}
        className="flex flex-col items-center rounded-xl px-2 py-1 transition-colors hover:bg-secondary/60"
      >
        <p className="text-xs text-muted-foreground">シート</p>
        <p className="text-lg font-semibold text-gold">
          {player.tableNo && player.seatNo ? `${player.tableNo}-${player.seatNo}` : "未設定"}
        </p>
      </button>

      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>シートを変更</DialogTitle>
          </DialogHeader>

          <SeatSelector
            eventType={player.eventType}
            tableNo={draft.tableNo}
            seatNo={draft.seatNo}
            occupiedSeats={occupiedSeats}
            onChange={setDraft}
          />

          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" className="rounded-xl" onClick={() => setOpen(false)}>
              キャンセル
            </Button>
            <Button className="rounded-xl" onClick={handleSave} disabled={updateSeat.isPending}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
