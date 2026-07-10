-- Manual seat assignment: table letter A-Z + seat number 1-9.
-- Seats are shared across MAIN/SIDE (one physical table set), and only
-- "active" players hold a seat — busting or deleting a player frees it.

alter table players
  add column if not exists table_no text,
  add column if not exists seat_no smallint;

do $$ begin
  alter table players
    add constraint players_table_no_check check (table_no ~ '^[A-Z]$');
exception when duplicate_object then null; end $$;

do $$ begin
  alter table players
    add constraint players_seat_no_check check (seat_no between 1 and 9);
exception when duplicate_object then null; end $$;

-- At most one active player may occupy a given table+seat at a time.
-- Busted/deleted players don't hold the constraint, so the seat frees up.
create unique index if not exists idx_players_active_seat
  on players (table_no, seat_no)
  where status = 'active' and table_no is not null and seat_no is not null;

do $$ begin
  alter type entry_action add value if not exists 'seat_change';
exception when duplicate_object then null; end $$;
