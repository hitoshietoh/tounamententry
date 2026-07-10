"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  SEAT_NUMBERS,
  TABLE_LETTERS,
  type EventType,
  type OccupiedSeat,
} from "@/types/player";

interface SeatSelectorProps {
  /** Event the player being seated belongs to — tables never mix MAIN and SIDE. */
  eventType: EventType;
  tableNo: string | null;
  seatNo: number | null;
  occupiedSeats: OccupiedSeat[];
  onChange: (seat: { tableNo: string | null; seatNo: number | null }) => void;
}

export function SeatSelector({
  eventType,
  tableNo,
  seatNo,
  occupiedSeats,
  onChange,
}: SeatSelectorProps) {
  const otherEvent: EventType = eventType === "MAIN" ? "SIDE" : "MAIN";
  const tablesUsedByOtherEvent = new Set(
    occupiedSeats.filter((s) => s.eventType === otherEvent).map((s) => s.tableNo),
  );
  const occupiedSeatNumbersForTable = new Set(
    occupiedSeats.filter((s) => s.tableNo === tableNo).map((s) => s.seatNo),
  );

  function handleTableChange(newTable: string | null) {
    // Changing table: if the currently picked seat number is taken at the
    // new table, clear it instead of silently keeping an invalid pick.
    const stillFree =
      seatNo !== null &&
      !occupiedSeats.some((s) => s.tableNo === newTable && s.seatNo === seatNo);
    onChange({ tableNo: newTable, seatNo: newTable && stillFree ? seatNo : null });
  }

  return (
    <div className="flex items-center gap-2">
      <Select value={tableNo ?? undefined} onValueChange={handleTableChange}>
        <SelectTrigger className="rounded-xl">
          <SelectValue placeholder="テーブル" />
        </SelectTrigger>
        <SelectContent>
          {TABLE_LETTERS.map((letter) => {
            const isOtherEvent = tablesUsedByOtherEvent.has(letter);
            return (
              <SelectItem key={letter} value={letter} disabled={isOtherEvent}>
                {letter}
                {isOtherEvent ? `（${otherEvent}使用中）` : ""}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      <Select
        value={seatNo !== null ? String(seatNo) : undefined}
        onValueChange={(value) => onChange({ tableNo, seatNo: value ? Number(value) : null })}
        disabled={!tableNo}
      >
        <SelectTrigger className="rounded-xl">
          <SelectValue placeholder="シート" />
        </SelectTrigger>
        <SelectContent>
          {SEAT_NUMBERS.map((num) => {
            const isOccupied = occupiedSeatNumbersForTable.has(num);
            return (
              <SelectItem key={num} value={String(num)} disabled={isOccupied}>
                {num}
                {isOccupied ? "（使用中）" : ""}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      {(tableNo || seatNo) && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onChange({ tableNo: null, seatNo: null })}
        >
          クリア
        </Button>
      )}
    </div>
  );
}
