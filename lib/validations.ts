import { z } from "zod";
import { PLAYER_ID_LENGTH } from "@/lib/ocr/crop";

export const gameIdSchema = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${PLAYER_ID_LENGTH}}$`), `IDは${PLAYER_ID_LENGTH}桁の数字で入力してください`);

export const eventTypeSchema = z.enum(["MAIN", "SIDE"]);

export const registerEntrySchema = z.object({
  gameId: gameIdSchema,
  eventType: eventTypeSchema,
});

export type RegisterEntryInput = z.infer<typeof registerEntrySchema>;

export const playerListFiltersSchema = z.object({
  search: z.string().trim().optional(),
  eventType: z.union([eventTypeSchema, z.literal("all")]).optional(),
  status: z.enum(["all", "active", "busted"]).optional(),
});
