
drop policy if exists "blocks_barber_manage_team" on public.barber_time_blocks;
drop policy if exists "barber_insert_own_time_blocks" on public.barber_time_blocks;
drop policy if exists "barber_update_own_time_blocks" on public.barber_time_blocks;

create policy "barber_insert_own_time_blocks"
on public.barber_time_blocks
for insert
to authenticated
with check (
  private.is_active_barber()
  and barber_id = (select auth.uid())
  and ends_at > starts_at
  and not exists (
    select 1
    from public.bookings b
    where b.barber_id = (select auth.uid())
      and b.status in ('Pending', 'Confirmed', 'Checked In', 'In Progress')
      and tstzrange(b.starts_at, b.ends_at, '[)')
          && tstzrange(public.barber_time_blocks.starts_at, public.barber_time_blocks.ends_at, '[)')
  )
);

create policy "barber_update_own_time_blocks"
on public.barber_time_blocks
for update
to authenticated
using (
  private.is_active_barber()
  and barber_id = (select auth.uid())
)
with check (
  private.is_active_barber()
  and barber_id = (select auth.uid())
  and ends_at > starts_at
  and not exists (
    select 1
    from public.bookings b
    where b.barber_id = (select auth.uid())
      and b.status in ('Pending', 'Confirmed', 'Checked In', 'In Progress')
      and tstzrange(b.starts_at, b.ends_at, '[)')
          && tstzrange(public.barber_time_blocks.starts_at, public.barber_time_blocks.ends_at, '[)')
  )
);
