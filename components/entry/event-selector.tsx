"use client";

import { cn } from "@/lib/utils";
import { EVENT_TYPES, type EventType } from "@/types/player";

export function EventSelector({
  value,
  onChange,
}: {
  value: EventType;
  onChange: (value: EventType) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {EVENT_TYPES.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => onChange(option)}
          className={cn(
            "rounded-2xl border-2 px-4 py-4 text-center text-lg font-bold tracking-wider transition-colors",
            value === option
              ? "border-primary bg-primary/15 text-primary"
              : "border-border bg-secondary/40 text-muted-foreground hover:border-primary/40",
          )}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
