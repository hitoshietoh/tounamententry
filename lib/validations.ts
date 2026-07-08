import { z } from "zod";

export const gameIdSchema = z
  .string()
  .trim()
  .regex(/^\d{9,12}$/, "IDは9〜12桁の数字で入力してください");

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
