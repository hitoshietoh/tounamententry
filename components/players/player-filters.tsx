"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { PlayerListFilters } from "@/types/player";

interface PlayerFiltersProps {
  filters: PlayerListFilters;
  onChange: (filters: PlayerListFilters) => void;
}

export function PlayerFilters({ filters, onChange }: PlayerFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="IDで検索"
          className="rounded-xl pl-9"
          value={filters.search ?? ""}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
      </div>

      <Select
        value={filters.eventType ?? "all"}
        onValueChange={(value) =>
          onChange({ ...filters, eventType: value as PlayerListFilters["eventType"] })
        }
      >
        <SelectTrigger className="rounded-xl sm:w-40">
          <SelectValue placeholder="イベント" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">全イベント</SelectItem>
          <SelectItem value="MAIN">MAIN</SelectItem>
          <SelectItem value="SIDE">SIDE</SelectItem>
        </SelectContent>
      </Select>

      <Tabs
        value={filters.status ?? "all"}
        onValueChange={(value) =>
          onChange({ ...filters, status: value as PlayerListFilters["status"] })
        }
      >
        <TabsList className="rounded-xl">
          <TabsTrigger value="all">すべて</TabsTrigger>
          <TabsTrigger value="active">参加中のみ</TabsTrigger>
          <TabsTrigger value="busted">シートアウトのみ</TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  );
}
