import Link from "next/link";
import { cn } from "@/lib/utils";
import { SEAT_NUMBERS } from "@/types/player";
import type { EventType, Player } from "@/types/player";

const SEAT_ANGLE_STEP = 360 / SEAT_NUMBERS.length;

function seatPosition(seatIndex: number) {
  const angleDeg = -90 + (seatIndex - 1) * SEAT_ANGLE_STEP;
  const angleRad = (angleDeg * Math.PI) / 180;
  return {
    left: `${50 + 44 * Math.cos(angleRad)}%`,
    top: `${50 + 44 * Math.sin(angleRad)}%`,
  };
}

interface TableOvalProps {
  tableNo: string;
  seats: Map<number, Player>;
  eventType: EventType;
}

export function TableOval({ tableNo, seats, eventType }: TableOvalProps) {
  const ownCount = [...seats.values()].filter((p) => p.eventType === eventType).length;

  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex w-full items-center justify-between px-1">
        <span className="text-sm font-bold tracking-wide text-foreground">テーブル {tableNo}</span>
        <span className="text-xs text-muted-foreground">{ownCount}/9</span>
      </div>

      <div className="relative aspect-[2/1] w-full max-w-xs rounded-[50%] border-2 border-emerald-800/60 bg-emerald-950/40">
        {SEAT_NUMBERS.map((seatNo) => {
          const player = seats.get(seatNo);
          const style = seatPosition(seatNo);

          if (!player) {
            return (
              <div
                key={seatNo}
                style={style}
                className="absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-dashed border-border text-xs text-muted-foreground"
              >
                {seatNo}
              </div>
            );
          }

          const isOwnEvent = player.eventType === eventType;

          if (isOwnEvent) {
            return (
              <Link
                key={seatNo}
                href={`/players/${player.id}`}
                title={`${player.gameId} (${player.eventType})`}
                style={style}
                className="absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-2 ring-gold/70 transition-transform hover:scale-110"
              >
                {seatNo}
              </Link>
            );
          }

          return (
            <div
              key={seatNo}
              title={`他イベント使用中 (${player.eventType})`}
              style={style}
              className={cn(
                "absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full",
                "bg-muted text-xs text-muted-foreground ring-1 ring-border",
              )}
            >
              {seatNo}
            </div>
          );
        })}
      </div>
    </div>
  );
}
