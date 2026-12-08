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
as $function$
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

  if not found then
    raise exception 'Service is unavailable';
  end if;

  if p_starts_at is null or p_starts_at <= now()
     or p_starts_at > now() + interval '14 days' then
    raise exception 'Bookings must be in the next 14 days';
  end if;

  v_local_start := p_starts_at at time zone 'Asia/Bangkok';
  v_end := p_starts_at + make_interval(mins => v_service.duration_minutes);

  if exists (
    select 1
    from public.shop_weekly_closed_days d
    where d.weekday = extract(dow from v_local_start)::smallint
  ) then
    raise exception 'The shop is closed on the selected day';
  end if;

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
        select 1
        from public.barber_weekly_days_off d
        where d.barber_id = p.id
          and d.weekday = extract(dow from v_local_start)::smallint
      )
      and not exists (
        select 1
        from public.barber_time_blocks b
        where b.barber_id = p.id
          and tstzrange(b.starts_at, b.ends_at, '[)') && tstzrange(p_starts_at, v_end, '[)')
      )
    order by
      case when p_barber_id is null then (
        select count(*)
        from public.bookings existing
        where existing.barber_id = p.id
          and (existing.starts_at at time zone 'Asia/Bangkok')::date =
              (p_starts_at at time zone 'Asia/Bangkok')::date
          and existing.status in ('Pending', 'Confirmed', 'Checked In', 'In Progress', 'Completed')
      ) else 0 end asc,
      p.id
  loop
    begin
      insert into public.bookings(
        customer_id, service_id, barber_id, starts_at, ends_at,
        service_name_snapshot, price_thb_snapshot, duration_minutes_snapshot,
        status, source, payment_status
      )
      values (
        v_customer_id, v_service.id, v_candidate.id, p_starts_at, v_end,
        v_service.name, v_service.price_thb, v_service.duration_minutes,
        'Pending', 'Online', 'Unpaid'
      )
      returning id, bookings.booking_code into v_booking_id, v_booking_code;

      return query
      select v_booking_id, v_booking_code, v_candidate.id, p_starts_at, v_end;
      return;
    exception when exclusion_violation or unique_violation then
      null;
    end;
  end loop;

  raise exception 'No barber is available for this time. Please choose another slot';
end;
$function$;

create or replace function public.create_owner_walkin_booking(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_service_id uuid,
  p_starts_at timestamptz,
  p_barber_id uuid
)
returns table (
  booking_id uuid,
  booking_code text,
  queue_date date,
  queue_number integer,
  assigned_barber_id uuid,
  starts_at timestamptz,
  ends_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_customer_id uuid;
  v_service public.services%rowtype;
  v_barber public.profiles%rowtype;
  v_end timestamptz;
  v_local_start timestamp;
  v_booking_id uuid;
  v_booking_code text;
  v_queue_date date;
  v_queue_number integer;
  v_phone text;
begin
  if auth.uid() is null or not private.is_owner() then
    raise exception 'Only the shop owner can add walk-in bookings';
  end if;

  if nullif(trim(p_customer_name), '') is null then
    raise exception 'Customer name is required';
  end if;

  v_phone := regexp_replace(coalesce(p_customer_phone, ''), '[^0-9]', '', 'g');
  if length(v_phone) < 9 or length(v_phone) > 15 then
    raise exception 'Please enter a valid phone number';
  end if;

  select * into v_service
  from public.services s
  where s.id = p_service_id and s.is_active = true;
  if not found then
    raise exception 'Service is unavailable';
  end if;

  select * into v_barber
  from public.profiles p
  where p.id = p_barber_id and p.role = 'barber' and p.is_active = true;
  if not found then
    raise exception 'Please select an active barber';
  end if;

  if p_starts_at is null then
    raise exception 'Start time is required';
  end if;

  v_local_start := p_starts_at at time zone 'Asia/Bangkok';
  v_end := p_starts_at + make_interval(mins => v_service.duration_minutes);

  if exists (
    select 1
    from public.shop_weekly_closed_days d
    where d.weekday = extract(dow from v_local_start)::smallint
  ) then
    raise exception 'The shop is closed on the selected day';
  end if;

  if (v_local_start)::date <> (now() at time zone 'Asia/Bangkok')::date
     or p_starts_at < now() - interval '30 minutes'
     or extract(hour from v_local_start) < 10
     or extract(minute from v_local_start) not in (0, 30)
     or (v_end at time zone 'Asia/Bangkok')::time > time '20:00' then
    raise exception 'Walk-in bookings must be scheduled today during opening hours';
  end if;

  if exists (
    select 1
    from public.barber_weekly_days_off d
    where d.barber_id = p_barber_id
      and d.weekday = extract(dow from v_local_start)::smallint
  ) then
    raise exception 'This barber is off today';
  end if;

  if exists (
    select 1
    from public.barber_time_blocks b
    where b.barber_id = p_barber_id
      and tstzrange(b.starts_at, b.ends_at, '[)') && tstzrange(p_starts_at, v_end, '[)')
  ) then
    raise exception 'This barber is unavailable at the selected time';
  end if;

  select c.id into v_customer_id
  from public.customers c
  where c.phone = v_phone
  limit 1;

  if v_customer_id is null then
    insert into public.customers(full_name, phone, email, marketing_consent)
    values (trim(p_customer_name), v_phone, nullif(trim(coalesce(p_customer_email, '')), ''), false)
    on conflict (phone) do nothing
    returning id into v_customer_id;

    if v_customer_id is null then
      select c.id into v_customer_id
      from public.customers c
      where c.phone = v_phone;
    end if;
  end if;

  insert into public.bookings(
    customer_id, service_id, barber_id, starts_at, ends_at,
    service_name_snapshot, price_thb_snapshot, duration_minutes_snapshot,
    status, source, payment_status
  )
  values (
    v_customer_id, v_service.id, p_barber_id, p_starts_at, v_end,
    v_service.name, v_service.price_thb, v_service.duration_minutes,
    'Checked In', 'Walk-in', 'Unpaid'
  )
  returning id, bookings.booking_code, bookings.queue_date, bookings.queue_number
  into v_booking_id, v_booking_code, v_queue_date, v_queue_number;

  insert into public.audit_logs(actor_id, action, entity_type, entity_id, details)
  values (
    auth.uid(), 'owner_created_walkin_booking', 'booking', v_booking_id::text,
    jsonb_build_object('customer_id', v_customer_id, 'barber_id', p_barber_id, 'queue_number', v_queue_number)
  );

  return query
  select v_booking_id, v_booking_code, v_queue_date, v_queue_number, p_barber_id, p_starts_at, v_end;
end;
$function$;

revoke all on function public.create_customer_booking(uuid, timestamptz, uuid) from public;
revoke all on function public.create_customer_booking(uuid, timestamptz, uuid) from anon;
grant execute on function public.create_customer_booking(uuid, timestamptz, uuid) to authenticated;

revoke all on function public.create_owner_walkin_booking(text, text, text, uuid, timestamptz, uuid) from public;
revoke all on function public.create_owner_walkin_booking(text, text, text, uuid, timestamptz, uuid) from anon;
grant execute on function public.create_owner_walkin_booking(text, text, text, uuid, timestamptz, uuid) to authenticated;