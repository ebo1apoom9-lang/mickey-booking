
create unique index if not exists barber_weekly_days_off_one_day_per_barber
on public.barber_weekly_days_off (barber_id);

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.barber_weekly_days_off'::regclass
      and conname = 'barber_weekly_days_off_weekday_range'
  ) then
    alter table public.barber_weekly_days_off
      add constraint barber_weekly_days_off_weekday_range
      check (weekday between 0 and 6);
  end if;
end $$;
