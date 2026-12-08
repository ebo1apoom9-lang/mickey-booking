drop policy if exists "active_barbers_manage_all_time_blocks" on public.barber_time_blocks;
create policy "active_barbers_manage_all_time_blocks"
on public.barber_time_blocks
for all to authenticated
using (private.is_active_barber())
with check (
  private.is_active_barber()
  and exists (
    select 1 from public.profiles p
    where p.id = barber_time_blocks.barber_id
      and p.role = 'barber'
      and p.is_active = true
  )
  and ends_at > starts_at
  and not exists (
    select 1 from public.bookings b
    where b.barber_id = barber_time_blocks.barber_id
      and b.status in ('Pending', 'Confirmed', 'Checked In', 'In Progress')
      and tstzrange(b.starts_at, b.ends_at, '[)') &&
          tstzrange(barber_time_blocks.starts_at, barber_time_blocks.ends_at, '[)')
  )
);
drop policy if exists "active_barbers_read_all_weekly_days_off" on public.barber_weekly_days_off;
create policy "active_barbers_read_all_weekly_days_off"
on public.barber_weekly_days_off
for select to authenticated
using (private.is_active_barber());