
alter table public.profiles
  drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role = any (array['owner'::text, 'barber'::text, 'customer'::text]));

create or replace function public.owner_set_customer_role(
  p_customer_id uuid,
  p_role text
)
returns table(customer_id uuid, auth_user_id uuid, full_name text, role text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_name text;
  v_phone text;
  v_current_role text;
  v_owner_count integer;
begin
  if auth.uid() is null or not private.is_owner() then
    raise exception 'Only the owner can change account roles' using errcode = '42501';
  end if;

  if p_role not in ('customer', 'barber', 'owner') then
    raise exception 'Invalid role' using errcode = '22023';
  end if;

  select c.auth_user_id, c.full_name, c.phone
    into v_user_id, v_name, v_phone
  from public.customers c
  where c.id = p_customer_id;

  if v_user_id is null then
    raise exception 'Customer account is not linked to a login account' using errcode = 'P0002';
  end if;

  select p.role into v_current_role
  from public.profiles p
  where p.id = v_user_id;

  if v_current_role = 'owner' and p_role <> 'owner' then
    select count(*) into v_owner_count
    from public.profiles p
    where p.role = 'owner' and p.is_active = true;
    if v_owner_count <= 1 then
      raise exception 'Cannot change the last active owner account' using errcode = '23514';
    end if;
  end if;

  insert into public.profiles (id, full_name, role, phone, is_active, updated_at)
  values (v_user_id, v_name, p_role, v_phone, true, now())
  on conflict (id) do update
    set full_name = excluded.full_name,
        role = excluded.role,
        phone = excluded.phone,
        is_active = true,
        updated_at = now();

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (
    auth.uid(),
    'change_account_role',
    'customer',
    p_customer_id::text,
    jsonb_build_object('previous_role', coalesce(v_current_role, 'customer'), 'new_role', p_role)
  );

  return query
  select p_customer_id, v_user_id, v_name, p_role;
end;
$$;

revoke all on function public.owner_set_customer_role(uuid, text) from public, anon;
grant execute on function public.owner_set_customer_role(uuid, text) to authenticated;
