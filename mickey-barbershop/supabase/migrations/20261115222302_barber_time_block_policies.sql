
create policy "barber_read_own_time_blocks"
on public.barber_time_blocks
for select
to authenticated
using (
  private.is_active_barber()
  and barber_id = (select auth.uid())
);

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
          && tstzrange(starts_at, ends_at, '[)')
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
          && tstzrange(starts_at, ends_at, '[)')
  )
);

create policy "barber_delete_own_time_blocks"
on public.barber_time_blocks
for delete
to authenticated
using (
  private.is_active_barber()
  and barber_id = (select auth.uid())
);

create policy "owner_manage_barber_time_blocks"
on public.barber_time_blocks
for all
to authenticated
using (private.is_owner())
with check (private.is_owner());
