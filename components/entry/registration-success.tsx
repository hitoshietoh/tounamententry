import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Player } from "@/types/player";

export function RegistrationSuccess({
  player,
  onRegisterAnother,
}: {
  player: Player;
  onRegisterAnother: () => void;
}) {
  return (
    <Card className="rounded-2xl border-gold/40">
      <CardContent className="flex flex-col items-center gap-6 py-10 text-center">
        <CheckCircle2 className="size-12 text-gold" />
        <p className="text-lg font-bold tracking-wide text-gold">登録完了</p>

        <div className="space-y-4">
          <div>
            <p className="text-xs text-muted-foreground">ID</p>
            <p className="font-mono text-3xl font-semibold tabular-nums">{player.gameId}</p>
          </div>
          <div className="flex justify-center gap-8">
            <div>
              <p className="text-xs text-muted-foreground">イベント</p>
              <p className="text-lg font-semibold text-primary">{player.eventType}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">エントリー回数</p>
              <p className="text-lg font-semibold tabular-nums">{player.entryCount}回</p>
            </div>
            {player.tableNo && player.seatNo && (
              <div>
                <p className="text-xs text-muted-foreground">シート</p>
                <p className="text-lg font-semibold text-gold">
                  {player.tableNo}-{player.seatNo}
                </p>
              </div>
            )}
          </div>
        </div>

        <Button size="lg" className="w-full rounded-xl" onClick={onRegisterAnother}>
          続けて登録する
        </Button>
      </CardContent>
    </Card>
  );
}
