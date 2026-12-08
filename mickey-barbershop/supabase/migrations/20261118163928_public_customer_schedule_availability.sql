create or replace function public.get_public_booking_availability(p_date date)
returns table (
  barber_id uuid,
  starts_at timestamptz,
  ends_at timestamptz,
  availability_status text
)
language plpgsql
stable
security definer
set search_path = public, pg_temp
as $$
declare
  v_day_start timestamptz := (p_date::timestamp at time zone 'Asia/Bangkok');
  v_day_end timestamptz := ((p_date + 1)::timestamp at time zone 'Asia/Bangkok');
  v_weekday smallint := extract(dow from p_date)::smallint;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  return query
  select b.barber_id, b.starts_at, b.ends_at, 'BOOKED'::text
  from public.bookings b
  join public.profiles p on p.id = b.barber_id
  where p.role = 'barber' and p.is_active = true
    and b.status in ('Pending', 'Confirmed', 'Checked In', 'In Progress')
    and b.starts_at < v_day_end and b.ends_at > v_day_start

  union all

  select t.barber_id, t.starts_at, t.ends_at, 'BLOCKED'::text
  from public.barber_time_blocks t
  join public.profiles p on p.id = t.barber_id
  where p.role = 'barber' and p.is_active = true
    and t.starts_at < v_day_end and t.ends_at > v_day_start

  union all

  select d.barber_id, v_day_start, v_day_end, 'CLOSED'::text
  from public.barber_weekly_days_off d
  join public.profiles p on p.id = d.barber_id
  where p.role = 'barber' and p.is_active = true
    and d.weekday = v_weekday;
end;
$$;

revoke all on function public.get_public_booking_availability(date) from public;
grant execute on function public.get_public_booking_availability(date) to authenticated;