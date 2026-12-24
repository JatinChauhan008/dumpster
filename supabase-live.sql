-- Live count: how many people have the site open right now. Run once in the same Supabase project as supabase.sql.
-- Each open tab calls still_here() about once a minute with a random id, and gets the count back.
-- Only that id and the time are kept. Ids older than two minutes are deleted on the next call. Visitors can't read or change the table itself.
create schema if not exists private;
grant usage on schema private to anon;

create table if not exists private.live (tab uuid primary key, seen timestamptz not null default now());
alter table private.live enable row level security;
revoke all on private.live from public, anon, authenticated;

-- Without an id it only returns the count. New ids stop at 5000, so a flood can't fill the database.
create or replace function public.still_here(tab uuid default null) returns integer
language plpgsql volatile security definer set search_path = ''
as $$
begin
  delete from private.live l where l.tab in (
    select o.tab from private.live o where o.seen < now() - interval '2 minutes' for update skip locked);
  if still_here.tab is not null then
    update private.live l set seen = now() where l.tab = still_here.tab;
    if not found and (select count(*) from private.live) < 5000 then
      insert into private.live (tab) values (still_here.tab) on conflict do nothing;
    end if;
  end if;
  return (select count(*) from private.live l where l.seen >= now() - interval '2 minutes');
end
$$;
revoke all on function public.still_here(uuid) from public, authenticated;
grant execute on function public.still_here(uuid) to anon;
