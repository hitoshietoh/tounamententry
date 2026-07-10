import { z } from "zod";
import { PLAYER_ID_LENGTH } from "@/lib/ocr/crop";
import { TABLE_LETTERS } from "@/types/player";

export const gameIdSchema = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${PLAYER_ID_LENGTH}}$`), `IDは${PLAYER_ID_LENGTH}桁の数字で入力してください`);

export const eventTypeSchema = z.enum(["MAIN", "SIDE"]);

export const tableNoSchema = z.enum(TABLE_LETTERS as [string, ...string[]]);
export const seatNoSchema = z.number().int().min(1).max(9);

export const registerEntrySchema = z
  .object({
    gameId: gameIdSchema,
    eventType: eventTypeSchema,
    tableNo: tableNoSchema.nullable().optional(),
    seatNo: seatNoSchema.nullable().optional(),
  })
  .refine((data) => Boolean(data.tableNo) === Boolean(data.seatNo), {
    message: "テーブルとシート番号は両方選択してください",
    path: ["seatNo"],
  });

export type RegisterEntryInput = z.infer<typeof registerEntrySchema>;

export const seatAssignmentSchema = z
  .object({
    tableNo: tableNoSchema.nullable(),
    seatNo: seatNoSchema.nullable(),
  })
  .refine((data) => Boolean(data.tableNo) === Boolean(data.seatNo), {
    message: "テーブルとシート番号は両方選択してください",
    path: ["seatNo"],
  });

export type SeatAssignmentInput = z.infer<typeof seatAssignmentSchema>;

export const playerListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  eventType: z.union([eventTypeSchema, z.literal("all")]).optional(),
  status: z.enum(["all", "active", "busted"]).optional(),
});
