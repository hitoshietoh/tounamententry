export type EventType = "MAIN" | "SIDE";
export type PlayerStatus = "active" | "busted";
export type EntryAction = "entry" | "reentry" | "bust" | "restore" | "delete" | "seat_change";

export interface Database {
  public: {
    Tables: {
      players: {
        Row: {
          id: string;
          game_id: string;
          event_type: EventType;
          entry_count: number;
          status: PlayerStatus;
          table_no: string | null;
          seat_no: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          event_type: EventType;
          entry_count?: number;
          status?: PlayerStatus;
          table_no?: string | null;
          seat_no?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          event_type?: EventType;
          entry_count?: number;
          status?: PlayerStatus;
          table_no?: string | null;
          seat_no?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      entry_logs: {
        Row: {
          id: string;
          player_id: string;
          action: EntryAction;
          created_at: string;
        };
        Insert: {
          id?: string;
          player_id: string;
          action: EntryAction;
          created_at?: string;
        };
        Update: {
          id?: string;
          player_id?: string;
          action?: EntryAction;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      v_event_stats: {
        Row: {
          event_type: EventType;
          total_entries: number;
          remaining: number;
          busted: number;
        };
        Relationships: [];
      };
    };
    Functions: Record<string, never>;
  };
}
