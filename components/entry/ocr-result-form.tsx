"use client";

import { useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerEntrySchema, type RegisterEntryInput } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { EventSelector } from "@/components/entry/event-selector";
import { SeatSelector } from "@/components/entry/seat-selector";
import { useOccupiedSeats } from "@/hooks/use-occupied-seats";

interface OcrResultFormProps {
  initialGameId: string;
  hint?: string;
  isSubmitting: boolean;
  onSubmit: (values: RegisterEntryInput) => void;
  onRetake: () => void;
}

export function OcrResultForm({
  initialGameId,
  hint,
  isSubmitting,
  onSubmit,
  onRetake,
}: OcrResultFormProps) {
  const form = useForm<RegisterEntryInput>({
    resolver: zodResolver(registerEntrySchema),
    defaultValues: { gameId: initialGameId, eventType: "MAIN", tableNo: null, seatNo: null },
  });
  const { data: occupiedSeats = [] } = useOccupiedSeats();

  useEffect(() => {
    form.setValue("gameId", initialGameId, { shouldValidate: initialGameId.length > 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialGameId]);

  const eventType = useWatch({ control: form.control, name: "eventType" });
  const tableNo = useWatch({ control: form.control, name: "tableNo" });
  const seatNo = useWatch({ control: form.control, name: "seatNo" });

  // Tables are exclusive to one event. If switching the event (or a realtime
  // occupancy update) makes the picked table belong to the other event,
  // clear the pick rather than submitting a doomed assignment.
  useEffect(() => {
    if (
      tableNo &&
      occupiedSeats.some((s) => s.tableNo === tableNo && s.eventType !== eventType)
    ) {
      form.setValue("tableNo", null);
      form.setValue("seatNo", null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventType, tableNo, occupiedSeats]);

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="gameId">読み取り結果</Label>
        <Input
          id="gameId"
          inputMode="numeric"
          placeholder="例: 479212120"
          className="rounded-xl text-center font-mono text-2xl tracking-widest"
          {...form.register("gameId")}
        />
        {form.formState.errors.gameId ? (
          <p className="text-sm text-destructive">{form.formState.errors.gameId.message}</p>
        ) : (
          hint && <p className="text-xs text-muted-foreground">{hint}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label>イベント</Label>
        <EventSelector
          value={eventType}
          onChange={(value) => form.setValue("eventType", value, { shouldValidate: true })}
        />
      </div>

      <div className="space-y-1.5">
        <Label>シート（任意）</Label>
        <SeatSelector
          eventType={eventType}
          tableNo={tableNo ?? null}
          seatNo={seatNo ?? null}
          occupiedSeats={occupiedSeats}
          onChange={({ tableNo, seatNo }) => {
            form.setValue("tableNo", tableNo, { shouldValidate: true });
            form.setValue("seatNo", seatNo, { shouldValidate: true });
          }}
        />
        {form.formState.errors.seatNo && (
          <p className="text-sm text-destructive">{form.formState.errors.seatNo.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Button type="submit" size="lg" className="rounded-xl" disabled={isSubmitting}>
          {isSubmitting ? "登録中..." : "登録"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="text-muted-foreground"
          onClick={onRetake}
        >
          撮り直す
        </Button>
      </div>
    </form>
  );
}
