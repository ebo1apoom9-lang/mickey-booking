-- Individual barber leave dates. Date ranges are inclusive and expressed in the shop's local calendar.
create table if not exists public.barber_leaves (
  id uuid primary key default gen_random_uuid(),
  barber_id uuid not null references public.profiles(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  note text,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint barber_leaves_valid_date_range check (end_date >= start_date),
  constraint barber_leaves_note_length check (note is null or char_length(note) <= 160)
);

create index if not exists barber_leaves_barber_date_idx
  on public.barber_leaves (barber_id, start_date, end_date);

alter table public.barber_leaves enable row level security;

drop policy if exists barber_leaves_staff_read on public.barber_leaves;
create policy barber_leaves_staff_read
  on public.barber_leaves for select to authenticated
  using (private.is_owner() or private.is_active_barber());

drop policy if exists barber_leaves_owner_manage on public.barber_leaves;
create policy barber_leaves_owner_manage
  on public.barber_leaves for all to authenticated
  using (private.is_owner())
  with check (
    private.is_owner()
    and exists (
      select 1 from public.profiles p
      where p.id = barber_leaves.barber_id
        and p.role = 'barber'
        and p.is_active = true
    )
  );

revoke all on public.barber_leaves from anon, public;
grant select, insert, update, delete on public.barber_leaves to authenticated;

create or replace function public.prevent_booking_during_barber_leave()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking_date date;
begin
  if new.barber_id is null or new.starts_at is null then
    return new;
  end if;

  v_booking_date := (new.starts_at at time zone 'Asia/Bangkok')::date;

  if exists (
    select 1
    from public.barber_leaves l
    where l.barber_id = new.barber_id
      and v_booking_date between l.start_date and l.end_date
  ) then
    raise exception using errcode = '23P01', message = 'This barber is on leave for the selected date';
  end if;

  return new;
end;
$$;

drop trigger if exists bookings_prevent_barber_leave on public.bookings;
create trigger bookings_prevent_barber_leave
  before insert or update of barber_id, starts_at, ends_at
  on public.bookings
  for each row execute function public.prevent_booking_during_barber_leave();

-- Include individual leave periods in the customer-facing availability feed.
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
    and d.weekday = v_weekday

  union all

  select l.barber_id, v_day_start, v_day_end, 'CLOSED'::text
  from public.barber_leaves l
  join public.profiles p on p.id = l.barber_id
  where p.role = 'barber' and p.is_active = true
    and p_date between l.start_date and l.end_date;
end;
$$;

revoke all on function public.get_public_booking_availability(date) from public, anon;
grant execute on function public.get_public_booking_availability(date) to authenticated;

revoke all on function public.prevent_booking_during_barber_leave() from public, anon, authenticated;
