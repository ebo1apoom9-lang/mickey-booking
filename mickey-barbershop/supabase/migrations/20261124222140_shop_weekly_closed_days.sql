create table if not exists public.shop_weekly_closed_days (
  weekday smallint primary key check (weekday between 0 and 6),
  created_at timestamptz not null default now()
);
alter table public.shop_weekly_closed_days enable row level security;
create policy shop_closed_days_read_authenticated on public.shop_weekly_closed_days for select to authenticated using (true);
create policy shop_closed_days_owner_manage on public.shop_weekly_closed_days for all to authenticated using (private.is_owner()) with check (private.is_owner());
grant select, insert, update, delete on public.shop_weekly_closed_days to authenticated;