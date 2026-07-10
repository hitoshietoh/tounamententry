import { Card, CardContent } from "@/components/ui/card";
import { SeatEditor } from "@/components/player-detail/seat-editor";
import type { Player } from "@/types/player";

export function PlayerInfo({ player }: { player: Player }) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
        <div>
          <p className="text-xs text-muted-foreground">ID</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-foreground">
            {player.gameId}
          </p>
        </div>

        <div className="flex gap-8">
          <div>
            <p className="text-xs text-muted-foreground">イベント</p>
            <p className="text-lg font-semibold text-primary">{player.eventType}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">エントリー回数</p>
            <p className="text-lg font-semibold text-gold">{player.entryCount}回</p>
          </div>
          <SeatEditor player={player} />
        </div>
      </CardContent>
    </Card>
  );
}
