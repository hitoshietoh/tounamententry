"use client";

import { useState } from "react";
import { SeatMoveDialog } from "@/components/seat-move-dialog";
import type { Player } from "@/types/player";

export function SeatEditor({ player }: { player: Player }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex flex-col items-center rounded-xl px-2 py-1 transition-colors hover:bg-secondary/60"
      >
        <p className="text-xs text-muted-foreground">シート</p>
        <p className="text-lg font-semibold text-gold">
          {player.tableNo && player.seatNo ? `${player.tableNo}-${player.seatNo}` : "未設定"}
        </p>
      </button>

      <SeatMoveDialog player={open ? player : null} onOpenChange={setOpen} />
    </>
  );
}
