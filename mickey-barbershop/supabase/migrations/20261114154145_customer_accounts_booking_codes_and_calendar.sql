
-- My booking: authenticated customer accounts, booking codes, and team calendar foundation.
alter table public.customers
  add column if not exists auth_user_id uuid references auth.users(id) on delete cascade;

create unique index if not exists customers_auth_user_id_uidx
  on public.customers(auth_user_id) where auth_user_id is not null;

alter table public.bookings
  add column if not exists booking_code text;

update public.bookings
set booking_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 5))
where booking_code is null;

alter table public.bookings
  alter column booking_code set not null;

create unique index if not exists bookings_booking_code_uidx
  on public.bookings(booking_code);

-- Professional service names and descriptions; durations remain immutable.
update public.services set
  name = 'Haircut, Wash & Style',
  description = 'A precision haircut finished with a refreshing shampoo and a tailored professional style.',
  sort_order = 1
where lower(name) in ('haircut, wash, style', 'haircut, wash & style');

update public.services set
  name = 'Kids Haircut',
  description = 'A comfortable, age-appropriate haircut with careful detailing for younger guests.',
  sort_order = 2
where lower(name) = 'kids haircut';

update public.services set
  name = 'Hot Shave',
  description = 'A traditional hot-towel shave with expert straight-razor detailing for a clean, smooth finish.',
  sort_order = 3
where lower(name) = 'hot shave';

update public.services set
  name = 'Grey Coverage',
  description = 'Professional grey blending with a natural-looking black or brown finish.',
  sort_order = 4
where lower(name) like 'grey coverage%';

update public.services set
  name = 'Full Service',
  description = 'A complete grooming experience combining haircut, wash, styling and detailed finishing.',
  sort_order = 5
where lower(name) = 'full service';

-- Create customer records automatically from verified email/password sign-ups.
create or replace function private.handle_new_customer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_phone text;
begin
  v_phone := regexp_replace(coalesce(new.raw_user_meta_data ->> 'phone', ''), '[^0-9]', '', 'g');
  if length(v_phone) < 9 or length(v_phone) > 15 then
    raise exception 'A valid phone number is required to create a customer account';
  end if;

  insert into public.customers(auth_user_id, full_name, phone, email)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 'Customer'),
    v_phone,
    new.email
  )
  on conflict (auth_user_id) do update
    set email = excluded.email, updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_my_booking on auth.users;
create trigger on_auth_user_created_my_booking
after insert on auth.users
for each row execute function private.handle_new_customer();

alter table public.customers enable row level security;
alter table public.bookings enable row level security;

drop policy if exists customers_customer_read_own on public.customers;
create policy customers_customer_read_own
on public.customers for select to authenticated
using (auth_user_id = (select auth.uid()));

drop policy if exists bookings_customer_read_own on public.bookings;
create policy bookings_customer_read_own
on public.bookings for select to authenticated
using (
  exists (
    select 1 from public.customers c
    where c.id = bookings.customer_id
      and c.auth_user_id = (select auth.uid())
  )
);

-- Team calendar: every active barber can read the shared schedule.
drop policy if exists bookings_barber_read_own on public.bookings;
drop policy if exists bookings_barber_read_team on public.bookings;
create policy bookings_barber_read_team
on public.bookings for select to authenticated
using ((select private.is_active_barber()));

-- Barber mutations are performed through checked RPCs, not unrestricted table updates.
drop policy if exists bookings_barber_update_own on public.bookings;

-- Do not leave the legacy phone-only public RPCs callable.
revoke all on function public.create_online_booking(text, text, text, uuid, timestamptz, uuid) from public, anon, authenticated;
revoke all on function public.cancel_online_booking(uuid, text) from public, anon, authenticated;

create or replace function public.create_customer_booking(
  p_service_id uuid,
  p_starts_at timestamptz,
  p_barber_id uuid default null
)
returns table (
  booking_id uuid,
  booking_code text,
  assigned_barber_id uuid,
  starts_at timestamptz,
  ends_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_service public.services%rowtype;
  v_customer_id uuid;
  v_end timestamptz;
  v_local_start timestamp;
  v_candidate record;
  v_booking_id uuid;
  v_booking_code text;
begin
  if auth.uid() is null then
    raise exception 'Please sign in before booking';
  end if;

  select c.id into v_customer_id
  from public.customers c
  where c.auth_user_id = auth.uid();

  if v_customer_id is null then
    raise exception 'Customer account is not ready. Please contact the shop';
  end if;

  select * into v_service
  from public.services s
  where s.id = p_service_id and s.is_active = true;

  if not found then raise exception 'Service is unavailable'; end if;
  if p_starts_at is null or p_starts_at <= now()
     or p_starts_at > now() + interval '14 days' then
    raise exception 'Bookings must be in the next 14 days';
  end if;

  v_local_start := p_starts_at at time zone 'Asia/Bangkok';
  v_end := p_starts_at + make_interval(mins => v_service.duration_minutes);

  if extract(minute from v_local_start) <> 0
     or extract(second from v_local_start) <> 0
     or extract(hour from v_local_start) < 10
     or (v_end at time zone 'Asia/Bangkok')::time > time '20:00' then
    raise exception 'Service must fit within opening hours 10:00–20:00';
  end if;

  for v_candidate in
    select p.id
    from public.profiles p
    where p.role = 'barber' and p.is_active = true
      and (p_barber_id is null or p.id = p_barber_id)
      and not exists (
        select 1 from public.barber_weekly_days_off d
        where d.barber_id = p.id
          and d.weekday = extract(dow from v_local_start)::smallint
      )
      and not exists (
        select 1 from public.barber_time_blocks b
        where b.barber_id = p.id
          and tstzrange(b.starts_at, b.ends_at, '[)') && tstzrange(p_starts_at, v_end, '[)')
      )
    order by p.id
  loop
    begin
      insert into public.bookings(
        customer_id, service_id, barber_id, starts_at, ends_at,
        service_name_snapshot, price_thb_snapshot, duration_minutes_snapshot,
        status, source
      )
      values (
        v_customer_id, v_service.id, v_candidate.id, p_starts_at, v_end,
        v_service.name, v_service.price_thb, v_service.duration_minutes,
        'Confirmed', 'Online'
      )
      returning id, bookings.booking_code into v_booking_id, v_booking_code;

      return query select v_booking_id, v_booking_code, v_candidate.id, p_starts_at, v_end;
      return;
    exception when exclusion_violation or unique_violation then
      -- Try another barber if this candidate was booked concurrently.
      null;
    end;
  end loop;

  raise exception 'No barber is available for this time. Please choose another slot';
end;
$$;

create or replace function public.cancel_customer_booking(p_booking_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking public.bookings%rowtype;
begin
  if auth.uid() is null then raise exception 'Please sign in'; end if;

  select b.* into v_booking
  from public.bookings b
  join public.customers c on c.id = b.customer_id
  where b.id = p_booking_id
    and c.auth_user_id = auth.uid()
  for update of b;

  if not found then raise exception 'Booking not found'; end if;
  if v_booking.status <> 'Confirmed' or v_booking.source <> 'Online' then
    raise exception 'This booking cannot be cancelled online';
  end if;
  if v_booking.starts_at < now() + interval '2 hours' then
    raise exception 'Please call the shop because less than 2 hours remain';
  end if;

  update public.bookings
  set status = 'Cancelled',
      cancelled_at = now(),
      cancellation_reason = 'Customer self-service cancellation',
      updated_at = now()
  where id = p_booking_id;

  insert into public.audit_logs(actor_id, action, entity_type, entity_id, details)
  values (
    null, 'customer_cancelled_booking', 'booking', p_booking_id::text,
    jsonb_build_object('auth_user_id', auth.uid(), 'cancelled_at', now())
  );
  return true;
end;
$$;

revoke all on function public.create_customer_booking(uuid, timestamptz, uuid) from public, anon;
grant execute on function public.create_customer_booking(uuid, timestamptz, uuid) to authenticated;
revoke all on function public.cancel_customer_booking(uuid) from public, anon;
grant execute on function public.cancel_customer_booking(uuid) to authenticated;

-- Keep live team calendar updates enabled for the tables used by the dashboards.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'bookings'
  ) then
    alter publication supabase_realtime add table public.bookings;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'barber_time_blocks'
  ) then
    alter publication supabase_realtime add table public.barber_time_blocks;
  end if;
end $$;
