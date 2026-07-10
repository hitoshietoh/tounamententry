-- MAIN and SIDE never share a physical table: every active seated player
-- at a table must belong to the same event. Enforced with a trigger (not a
-- constraint) because the rule spans rows; the per-table advisory lock
-- serializes concurrent writes from multiple staff devices so two events
-- can't claim an empty table simultaneously.

create or replace function check_table_event_exclusive()
returns trigger as $$
begin
  if new.status = 'active' and new.table_no is not null then
    perform pg_advisory_xact_lock(hashtext('players_table_event:' || new.table_no));
    if exists (
      select 1 from players
      where table_no = new.table_no
        and status = 'active'
        and event_type <> new.event_type
        and id <> new.id
    ) then
      raise exception 'table % is occupied by the other event', new.table_no
        using errcode = '23P01'; -- exclusion_violation, mapped to TableEventMixError in the app
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_players_table_event_exclusive on players;
create trigger trg_players_table_event_exclusive
before insert or update on players
for each row execute function check_table_event_exclusive();
