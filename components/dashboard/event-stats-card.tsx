import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface EventStatsCardProps {
  title: string;
  totalEntries: number;
  remaining: number;
  busted: number;
  highlight?: boolean;
  href?: string;
}

function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "gold" | "primary" | "muted";
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1 rounded-xl bg-secondary/60 px-3 py-4 text-center">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-2xl font-semibold tabular-nums sm:text-3xl",
          tone === "gold" && "text-gold",
          tone === "primary" && "text-primary",
          tone === "muted" && "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}

export function EventStatsCard({
  title,
  totalEntries,
  remaining,
  busted,
  highlight,
  href,
}: EventStatsCardProps) {
  const card = (
    <Card
      className={cn(
        "rounded-2xl border-border/80",
        highlight && "border-gold/40 bg-gradient-to-br from-card to-secondary/40",
        href && "transition-colors hover:border-primary/60",
      )}
    >
      <CardHeader>
        <CardTitle
          className={cn(
            "flex items-center justify-between text-sm font-bold tracking-widest",
            highlight ? "text-gold" : "text-primary",
          )}
        >
          {title}
          {href && <ChevronRight className="size-4 text-muted-foreground" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex gap-2 sm:gap-3">
        <StatTile label="総エントリー数" value={totalEntries} tone="muted" />
        <StatTile label="残プレイヤー" value={remaining} tone="primary" />
        <StatTile label="シートアウト" value={busted} tone="gold" />
      </CardContent>
    </Card>
  );

  return href ? (
    <Link href={href} className="block">
      {card}
    </Link>
  ) : (
    card
  );
}
