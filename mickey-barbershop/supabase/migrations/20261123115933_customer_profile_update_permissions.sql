-- Limit direct customer-table updates to the three staff-editable profile fields.
revoke update on table public.customers from authenticated;
grant update (full_name, phone, notes) on table public.customers to authenticated;

-- Active barbers may update customer profile fields; owners are already covered by customers_owner_manage.
 drop policy if exists customers_barber_update_team on public.customers;
create policy customers_barber_update_team
on public.customers
for update
to authenticated
using ((select private.is_active_barber()))
with check ((select private.is_active_barber()));

-- A narrow SECURITY INVOKER RPC; RLS and column grants remain enforced.
create or replace function public.update_customer_staff_details(
  p_customer_id uuid,
  p_full_name text,
  p_phone text,
  p_notes text
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $function$
declare
  v_result jsonb;
begin
  if (select auth.uid()) is null then
    raise exception 'Authentication required';
  end if;

  if not ((select private.is_owner()) or (select private.is_active_barber())) then
    raise exception 'Only active owners and barbers can edit customer details';
  end if;

  if nullif(trim(p_full_name), '') is null then
    raise exception 'Customer name is required';
  end if;

  if nullif(trim(p_phone), '') is null then
    raise exception 'Customer phone is required';
  end if;

  update public.customers
  set full_name = trim(p_full_name),
      phone = trim(p_phone),
      notes = nullif(trim(coalesce(p_notes, '')), ''),
      updated_at = now()
  where id = p_customer_id
  returning jsonb_build_object(
    'id', id,
    'full_name', full_name,
    'phone', phone,
    'notes', notes
  ) into v_result;

  if v_result is null then
    raise exception 'Customer not found or you do not have permission to edit this customer';
  end if;

  return v_result;
end;
$function$;

revoke all on function public.update_customer_staff_details(uuid, text, text, text) from public, anon;
grant execute on function public.update_customer_staff_details(uuid, text, text, text) to authenticated;