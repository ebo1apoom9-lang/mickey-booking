create or replace function public.create_online_booking(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_service_id uuid,
  p_starts_at timestamp with time zone,
  p_barber_id uuid default null
)
returns table(
  booking_id uuid,
  assigned_barber_id uuid,
  starts_at timestamp with time zone,
  ends_at timestamp with time zone
)
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_service public.services%rowtype;
  v_customer_id uuid;
  v_end timestamptz;
  v_local_start timestamp;
  v_candidate record;
  v_booking_id uuid;
  v_phone text;
begin
  -- Require a valid signed-in customer; never trust caller-supplied identity alone.
  if auth.uid() is null then
    raise exception 'กรุณาเข้าสู่ระบบก่อนจองคิว';
  end if;

  v_phone := regexp_replace(coalesce(p_customer_phone,''), '[^0-9]', '', 'g');
  if coalesce(length(trim(p_customer_name)),0) < 2 or length(v_phone) < 9 or p_starts_at is null then
    raise exception 'กรุณากรอกชื่อ เบอร์โทร และเวลาให้ครบถ้วน';
  end if;

  select * into v_service from public.services s
  where s.id = p_service_id and s.is_active = true;
  if not found then raise exception 'ไม่พบบริการนี้'; end if;

  v_local_start := p_starts_at at time zone 'Asia/Bangkok';
  v_end := p_starts_at + make_interval(mins => v_service.duration_minutes);

  if p_starts_at <= now() or p_starts_at > now() + interval '14 days' then
    raise exception 'จองได้ล่วงหน้าไม่เกิน 14 วัน และต้องเป็นเวลาในอนาคต';
  end if;

  if extract(minute from v_local_start) <> 0 or extract(second from v_local_start) <> 0
     or extract(hour from v_local_start) < 10 or extract(hour from v_local_start) > 20
     or (v_end at time zone 'Asia/Bangkok')::time > time '21:00'
     or (v_service.duration_minutes = 120 and extract(hour from v_local_start) > 19) then
    raise exception 'เวลาเริ่มหรือระยะเวลาบริการอยู่นอกเวลาทำการ 10:00–21:00';
  end if;

  -- Update only this authenticated user's customer profile, or create a new one.
  select c.id into v_customer_id
  from public.customers c
  where c.auth_user_id = auth.uid()
  limit 1;

  if v_customer_id is null then
    insert into public.customers(full_name, phone, email, auth_user_id)
    values (trim(p_customer_name), v_phone, nullif(trim(p_customer_email),''), auth.uid())
    returning id into v_customer_id;
  else
    update public.customers
    set full_name = trim(p_customer_name),
        phone = v_phone,
        email = coalesce(nullif(trim(p_customer_email),''), email),
        updated_at = now()
    where id = v_customer_id;
  end if;

  for v_candidate in
    select p.id from public.profiles p
    where p.role = 'barber' and p.is_active = true
      and (p_barber_id is null or p.id = p_barber_id)
      and not exists (
        select 1 from public.barber_weekly_days_off d
        where d.barber_id = p.id and d.weekday = extract(dow from v_local_start)::smallint
      )
      and not exists (
        select 1 from public.barber_time_blocks b
        where b.barber_id = p.id
          and tstzrange(b.starts_at,b.ends_at,'[)') && tstzrange(p_starts_at,v_end,'[)')
      )
    order by p.id
  loop
    begin
      insert into public.bookings(
        customer_id,service_id,barber_id,starts_at,ends_at,
        service_name_snapshot,price_thb_snapshot,duration_minutes_snapshot,status,source
      ) values (
        v_customer_id,v_service.id,v_candidate.id,p_starts_at,v_end,
        v_service.name,v_service.price_thb,v_service.duration_minutes,'Confirmed','Online'
      ) returning id into v_booking_id;
      return query select v_booking_id,v_candidate.id,p_starts_at,v_end;
      return;
    exception when exclusion_violation then
      null;
    end;
  end loop;
  raise exception 'ช่วงเวลานี้ไม่มีช่างว่าง กรุณาเลือกเวลาอื่น';
end;
$function$;

revoke execute on function public.create_online_booking(text, text, text, uuid, timestamp with time zone, uuid) from public, anon;
grant execute on function public.create_online_booking(text, text, text, uuid, timestamp with time zone, uuid) to authenticated;