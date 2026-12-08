
drop policy if exists bookings_staff_read on public.bookings;
create policy bookings_owner_read on public.bookings
for select to authenticated using ((select private.is_owner()));
create policy bookings_barber_read_own on public.bookings
for select to authenticated using (barber_id = (select auth.uid()) and (select private.is_active_barber()));

drop policy if exists customers_staff_read on public.customers;
create policy customers_owner_read on public.customers
for select to authenticated using ((select private.is_owner()));
create policy customers_barber_read_assigned on public.customers
for select to authenticated using (
  exists (
    select 1 from public.bookings b
    where b.customer_id = customers.id
      and b.barber_id = (select auth.uid())
  ) and (select private.is_active_barber())
);

create or replace function public.create_online_booking(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_service_id uuid,
  p_starts_at timestamptz,
  p_barber_id uuid default null
)
returns table (booking_id uuid, assigned_barber_id uuid, starts_at timestamptz, ends_at timestamptz)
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
  v_phone text;
begin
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

  insert into public.customers(full_name, phone, email)
  values (trim(p_customer_name), v_phone, nullif(trim(p_customer_email),''))
  on conflict (phone) do update
    set full_name = excluded.full_name,
        email = coalesce(excluded.email, public.customers.email),
        updated_at = now()
  returning id into v_customer_id;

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
$$;
revoke all on function public.create_online_booking(text,text,text,uuid,timestamptz,uuid) from public;
grant execute on function public.create_online_booking(text,text,text,uuid,timestamptz,uuid) to anon, authenticated;

create or replace function public.cancel_online_booking(p_booking_id uuid,p_customer_phone text)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare v_booking public.bookings%rowtype; v_phone text;
begin
  v_phone := regexp_replace(coalesce(p_customer_phone,''), '[^0-9]', '', 'g');
  select b.* into v_booking from public.bookings b
  join public.customers c on c.id=b.customer_id
  where b.id=p_booking_id and c.phone=v_phone for update of b;
  if not found then raise exception 'ไม่พบรายการจองหรือเบอร์โทรไม่ตรงกัน'; end if;
  if v_booking.status <> 'Confirmed' or v_booking.source <> 'Online' then
    raise exception 'รายการนี้ไม่สามารถยกเลิกผ่านระบบได้';
  end if;
  if v_booking.starts_at < now() + interval '2 hours' then
    raise exception 'กรุณาโทรติดต่อร้านหรือช่างผู้รับผิดชอบ เนื่องจากเหลือเวลาน้อยกว่า 2 ชั่วโมง';
  end if;
  update public.bookings set status='Cancelled',cancelled_at=now(),
    cancellation_reason='Customer self-service cancellation',updated_at=now()
  where id=p_booking_id;
  insert into public.audit_logs(actor_id,action,entity_type,entity_id,details)
  values(null,'customer_cancelled_booking','booking',p_booking_id::text,
    jsonb_build_object('source','Online','cancelled_at',now()));
  return true;
end;
$$;
revoke all on function public.cancel_online_booking(uuid,text) from public;
grant execute on function public.cancel_online_booking(uuid,text) to anon, authenticated;
