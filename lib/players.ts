import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, EventType } from "@/types/database";
import type {
  DashboardStats,
  EntryLog,
  EventStats,
  OccupiedSeat,
  Player,
  PlayerListFilters,
  PlayerWithHistory,
  RegisterResult,
} from "@/types/player";
import { EVENT_TYPES } from "@/types/player";

type Client = SupabaseClient<Database>;
type PlayerRow = Database["public"]["Tables"]["players"]["Row"];
type EntryLogRow = Database["public"]["Tables"]["entry_logs"]["Row"];
type EventStatsRow = Database["public"]["Views"]["v_event_stats"]["Row"];

/** Base for seat-assignment rejections whose message is safe to show as-is. */
export class SeatAssignmentError extends Error {}

/** Thrown when a seat assignment loses a race to another active player. */
export class SeatTakenError extends SeatAssignmentError {
  constructor() {
    super("そのシートは既に使用されています");
    this.name = "SeatTakenError";
  }
}

/**
 * Thrown when a seat assignment would mix MAIN and SIDE players at one
 * table — tables are exclusive to a single event.
 */
export class TableEventMixError extends SeatAssignmentError {
  constructor() {
    super("そのテーブルは別イベントで使用中です");
    this.name = "TableEventMixError";
  }
}

function pgErrorCode(error: unknown): string | undefined {
  return typeof error === "object" && error !== null && "code" in error
    ? (error as { code?: string }).code
    : undefined;
}

/** Maps DB seat-constraint violations to app errors; returns null otherwise. */
function seatAssignmentError(error: unknown): SeatAssignmentError | null {
  const code = pgErrorCode(error);
  if (code === "23505") return new SeatTakenError();
  // 23P01 (exclusion_violation) is raised by trg_players_table_event_exclusive.
  if (code === "23P01") return new TableEventMixError();
  return null;
}

function mapPlayer(row: PlayerRow): Player {
  return {
    id: row.id,
    gameId: row.game_id,
    eventType: row.event_type,
    entryCount: row.entry_count,
    status: row.status,
    tableNo: row.table_no,
    seatNo: row.seat_no,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapEntryLog(row: EntryLogRow): EntryLog {
  return {
    id: row.id,
    playerId: row.player_id,
    action: row.action,
    createdAt: row.created_at,
  };
}

function mapEventStats(row: EventStatsRow): EventStats {
  return {
    eventType: row.event_type,
    totalEntries: row.total_entries,
    remaining: row.remaining,
    busted: row.busted,
  };
}

export async function getEventStats(client: Client): Promise<DashboardStats> {
  const { data, error } = await client.from("v_event_stats").select("*");
  if (error) throw error;

  const rows = (data ?? []).map(mapEventStats);
  const byEvent = Object.fromEntries(
    EVENT_TYPES.map((eventType) => [
      eventType,
      rows.find((r) => r.eventType === eventType) ?? {
        eventType,
        totalEntries: 0,
        remaining: 0,
        busted: 0,
      },
    ]),
  ) as Record<EventType, EventStats>;

  const all = EVENT_TYPES.reduce(
    (acc, eventType) => ({
      totalEntries: acc.totalEntries + byEvent[eventType].totalEntries,
      remaining: acc.remaining + byEvent[eventType].remaining,
      busted: acc.busted + byEvent[eventType].busted,
    }),
    { totalEntries: 0, remaining: 0, busted: 0 },
  );

  return { byEvent, all };
}

export async function listPlayers(
  client: Client,
  filters: PlayerListFilters = {},
): Promise<Player[]> {
  let query = client.from("players").select("*").order("updated_at", { ascending: false });

  if (filters.search) {
    query = query.ilike("game_id", `%${filters.search}%`);
  }
  if (filters.eventType && filters.eventType !== "all") {
    query = query.eq("event_type", filters.eventType);
  }
  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(mapPlayer);
}

export async function getPlayerWithHistory(
  client: Client,
  id: string,
): Promise<PlayerWithHistory | null> {
  const { data: playerRow, error: playerError } = await client
    .from("players")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (playerError) throw playerError;
  if (!playerRow) return null;

  const { data: logRows, error: logError } = await client
    .from("entry_logs")
    .select("*")
    .eq("player_id", id)
    .order("created_at", { ascending: true });
  if (logError) throw logError;

  return {
    ...mapPlayer(playerRow),
    history: (logRows ?? []).map(mapEntryLog),
  };
}

async function insertLog(client: Client, playerId: string, action: EntryLogRow["action"]) {
  const { error } = await client.from("entry_logs").insert({ player_id: playerId, action });
  if (error) throw error;
}

/**
 * Seats held by currently-active players, shared across MAIN/SIDE (one
 * physical table set). eventType lets the seat picker gray out tables the
 * other event is using — MAIN and SIDE never mix at one table.
 */
export async function getOccupiedSeats(
  client: Client,
  opts: { excludePlayerId?: string } = {},
): Promise<OccupiedSeat[]> {
  let query = client
    .from("players")
    .select("table_no, seat_no, event_type")
    .eq("status", "active")
    .not("table_no", "is", null)
    .not("seat_no", "is", null);

  if (opts.excludePlayerId) {
    query = query.neq("id", opts.excludePlayerId);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? [])
    .filter((row) => row.table_no !== null && row.seat_no !== null)
    .map((row) => ({
      tableNo: row.table_no as string,
      seatNo: row.seat_no as number,
      eventType: row.event_type,
    }));
}

/**
 * Registers a scan/manual entry. Creates a new player on first sighting;
 * otherwise reports whether the player is already active or needs the
 * caller to confirm a re-entry (busted -> active) before mutating anything.
 */
export async function registerOrCheckPlayer(
  client: Client,
  input: { gameId: string; eventType: EventType; tableNo?: string | null; seatNo?: number | null },
): Promise<RegisterResult> {
  const { data: existing, error: findError } = await client
    .from("players")
    .select("*")
    .eq("game_id", input.gameId)
    .eq("event_type", input.eventType)
    .maybeSingle();
  if (findError) throw findError;

  if (!existing) {
    const { data: created, error: insertError } = await client
      .from("players")
      .insert({
        game_id: input.gameId,
        event_type: input.eventType,
        table_no: input.tableNo ?? null,
        seat_no: input.seatNo ?? null,
      })
      .select("*")
      .single();
    if (insertError) {
      throw seatAssignmentError(insertError) ?? insertError;
    }

    await insertLog(client, created.id, "entry");
    return { kind: "created", player: mapPlayer(created) };
  }

  if (existing.status === "active") {
    return { kind: "already_active", player: mapPlayer(existing) };
  }

  return { kind: "busted_needs_confirmation", player: mapPlayer(existing) };
}

/**
 * Reactivates a busted player. `seat`, when passed, is whatever table/seat
 * was picked on this registration attempt and overwrites the player's
 * (possibly stale — their old seat was very likely handed to someone else
 * while they were busted) previous assignment. Omit it to leave the
 * player's existing table_no/seat_no untouched (used by the player-detail
 * "リエントリー" quick action, which has no seat picker of its own).
 */
export async function confirmReentry(
  client: Client,
  playerId: string,
  seat?: { tableNo: string | null; seatNo: number | null },
): Promise<Player> {
  const { data: current, error: findError } = await client
    .from("players")
    .select("*")
    .eq("id", playerId)
    .single();
  if (findError) throw findError;

  const { data: updated, error: updateError } = await client
    .from("players")
    .update({
      entry_count: current.entry_count + 1,
      status: "active",
      ...(seat ? { table_no: seat.tableNo, seat_no: seat.seatNo } : {}),
    })
    .eq("id", playerId)
    .select("*")
    .single();
  if (updateError) {
    throw seatAssignmentError(updateError) ?? updateError;
  }

  await insertLog(client, playerId, "reentry");
  return mapPlayer(updated);
}

export async function bustPlayer(client: Client, playerId: string): Promise<Player> {
  const { data: updated, error } = await client
    .from("players")
    .update({ status: "busted" })
    .eq("id", playerId)
    .select("*")
    .single();
  if (error) throw error;

  await insertLog(client, playerId, "bust");
  return mapPlayer(updated);
}

/** Admin correction: restores a busted player without incrementing entry_count. */
export async function restorePlayer(client: Client, playerId: string): Promise<Player> {
  const { data: updated, error } = await client
    .from("players")
    .update({ status: "active" })
    .eq("id", playerId)
    .select("*")
    .single();
  if (error) throw error;

  await insertLog(client, playerId, "restore");
  return mapPlayer(updated);
}

/** Hard delete; entry_logs cascade-delete with the player row. */
export async function deletePlayer(client: Client, playerId: string): Promise<void> {
  const { error } = await client.from("players").delete().eq("id", playerId);
  if (error) throw error;
}

/**
 * Assigns or clears a player's table/seat (table balancing, corrections).
 * Pass both null to clear. Throws SeatTakenError if another active player
 * already holds that seat (enforced by a DB partial unique index, so this
 * is also safe under concurrent writes from multiple staff devices).
 */
export async function updatePlayerSeat(
  client: Client,
  playerId: string,
  seat: { tableNo: string | null; seatNo: number | null },
): Promise<Player> {
  const { data: current, error: findError } = await client
    .from("players")
    .select("*")
    .eq("id", playerId)
    .single();
  if (findError) throw findError;

  const { data: updated, error: updateError } = await client
    .from("players")
    .update({ table_no: seat.tableNo, seat_no: seat.seatNo })
    .eq("id", playerId)
    .select("*")
    .single();
  if (updateError) {
    throw seatAssignmentError(updateError) ?? updateError;
  }

  const seatChanged = current.table_no !== seat.tableNo || current.seat_no !== seat.seatNo;
  if (seatChanged) {
    await insertLog(client, playerId, "seat_change");
  }

  return mapPlayer(updated);
}
