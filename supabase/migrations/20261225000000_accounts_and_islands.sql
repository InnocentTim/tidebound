-- Tidebound: one row per island, owned by an account.
-- Players can only read their own rows. Every write goes through the functions below, so the rules live on the server.
create table public.islands (
  user_id    uuid        not null references auth.users (id) on delete cascade,
  id         text        not null check (id ~ '^p[a-z0-9]{5,30}$'),
  at         bigint      not null check (at > 0),               -- when it was last played, by the player's own clock (ms)
  z          text        not null check (length(z) between 20 and 400000), -- the save, gzip in base64
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
comment on table public.islands is 'Saved islands. Written by the player''s own device, so gold and items in here are not proof of anything. A shared market needs its own tables.';

alter table public.islands enable row level security;
revoke all on public.islands from anon, authenticated;
grant select on public.islands to authenticated;
create policy "own islands" on public.islands for select to authenticated using ((select auth.uid()) = user_id);

-- Saves one island. p_base is the version this device last saw. If another device saved in between, nothing is
-- overwritten and the answer is false; the game then loads the other version and lets the player choose.
create function public.save_island(p_id text, p_base bigint, p_at bigint, p_z text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); n int;
begin
  if me is null then raise exception 'not signed in' using errcode = '42501'; end if;
  if not exists (select 1 from public.islands i where i.user_id = me and i.id = p_id) then
    select count(*) into n from public.islands i where i.user_id = me;
    if n >= 20 then raise exception 'too many islands' using errcode = 'P0001'; end if;
  end if;
  insert into public.islands as i (user_id, id, at, z) values (me, p_id, p_at, p_z)
  on conflict (user_id, id) do update set at = excluded.at, z = excluded.z, updated_at = now()
    where i.at = p_base or i.at = excluded.at;
  return found;
end $$;

create function public.delete_island(p_id text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from public.islands i where i.user_id = (select auth.uid()) and i.id = p_id;
end $$;

-- Removes the account that asks for it, and with it every island it holds.
create function public.delete_account() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from auth.users u where u.id = (select auth.uid());
end $$;

revoke execute on function public.save_island(text, bigint, bigint, text), public.delete_island(text), public.delete_account() from public, anon;
grant execute on function public.save_island(text, bigint, bigint, text), public.delete_island(text), public.delete_account() to authenticated;
