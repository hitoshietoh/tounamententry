import { Badge } from "@/components/ui/badge";
import type { PlayerStatus } from "@/types/player";

export function StatusBadge({ status }: { status: PlayerStatus }) {
  if (status === "active") {
    return (
      <Badge className="rounded-full border-transparent bg-primary/20 text-primary hover:bg-primary/20">
        参加中
      </Badge>
    );
  }

  return (
    <Badge className="rounded-full border-transparent bg-muted text-muted-foreground hover:bg-muted">
      シートアウト
    </Badge>
  );
}
