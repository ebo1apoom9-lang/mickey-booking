-- Automatically advance booking service statuses using the booking's scheduled timestamps.
-- Cancelled and No Show bookings are intentionally excluded.

create extension if not exists pg_cron with schema pg_catalog;

create or replace function public.sync_automatic_booking_statuses()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Finish overdue bookings first, including bookings whose start time was missed
  -- while the application was offline.
  update public.bookings
  set status = 'Completed',
      completed_at = coalesce(completed_at, now()),
      updated_at = now()
  where ends_at <= now()
    and status in ('Confirmed', 'Checked In', 'In Progress');

  -- A booking becomes In Progress only while it is inside its scheduled window.
  update public.bookings
  set status = 'In Progress',
      updated_at = now()
  where starts_at <= now()
    and ends_at > now()
    and status in ('Confirmed', 'Checked In');
end;
$$;

revoke all on function public.sync_automatic_booking_statuses() from public, anon, authenticated;

-- Run once immediately, then keep statuses synchronized every minute in the database.
select public.sync_automatic_booking_statuses();

do $$
begin
  if exists (
    select 1 from cron.job where jobname = 'sync-automatic-booking-statuses'
  ) then
    perform cron.unschedule(jobid)
    from cron.job
    where jobname = 'sync-automatic-booking-statuses';
  end if;

  perform cron.schedule(
    'sync-automatic-booking-statuses',
    '* * * * *',
    'select public.sync_automatic_booking_statuses();'
  );
end;
$$;
