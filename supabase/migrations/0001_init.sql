-- Poker tournament entry management: initial schema
-- players: one row per (game_id, event_type). Re-entry updates the existing row.
-- entry_logs: append-only history of actions taken on a player.

create extension if not exists pgcrypto;

do $$ begin
  create type event_type as enum ('MAIN', 'SIDE');
exception when duplicate_object then null; end $$;

do $$ begin
  create type player_status as enum ('active', 'busted');
exception when duplicate_object then null; end $$;

do $$ begin
  create type entry_action as enum ('entry', 'reentry', 'bust', 'restore', 'delete');
exception when duplicate_object then null; end $$;

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  game_id text not null,
  event_type event_type not null,
  entry_count int not null default 1,
  status player_status not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (game_id, event_type)
);

create table if not exists entry_logs (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references players(id) on delete cascade,
  action entry_action not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_entry_logs_player_id on entry_logs(player_id);
create index if not exists idx_players_event_status on players(event_type, status);
create index if not exists idx_players_game_id on players(game_id);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_players_updated_at on players;
create trigger trg_players_updated_at
before update on players
for each row execute function set_updated_at();

-- Aggregate stats consumed by the dashboard. total_entries counts distinct
-- players who bought in (not the sum of entry_count, which tracks re-buys
-- for a single player).
create or replace view v_event_stats as
select
  event_type,
  count(*) as total_entries,
  count(*) filter (where status = 'active') as remaining,
  count(*) filter (where status = 'busted') as busted
from players
group by event_type;

alter table players enable row level security;
alter table entry_logs enable row level security;

drop policy if exists "public read/write players" on players;
create policy "public read/write players" on players for all using (true) with check (true);

drop policy if exists "public read/write entry_logs" on entry_logs;
create policy "public read/write entry_logs" on entry_logs for all using (true) with check (true);

-- Realtime: allow subscribing to row changes for live dashboard/list updates.
do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'players'
  ) then
    alter publication supabase_realtime add table players;
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and tablename = 'entry_logs'
  ) then
    alter publication supabase_realtime add table entry_logs;
  end if;
end $$;
