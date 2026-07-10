import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { EntryAction, EntryLog } from "@/types/player";

const ACTION_LABELS: Record<EntryAction, string> = {
  entry: "エントリー",
  reentry: "リエントリー",
  bust: "シートアウト",
  restore: "復帰",
  delete: "削除",
  seat_change: "シート変更",
};

export function HistoryTimeline({ history }: { history: EntryLog[] }) {
  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle className="text-sm font-semibold text-muted-foreground">履歴</CardTitle>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">履歴はありません</p>
        ) : (
          <ol className="space-y-3">
            {history.map((log) => (
              <li key={log.id} className="flex items-center gap-3 text-sm">
                <span className="font-mono tabular-nums text-muted-foreground">
                  {format(new Date(log.createdAt), "HH:mm")}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span className="text-foreground">{ACTION_LABELS[log.action]}</span>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
