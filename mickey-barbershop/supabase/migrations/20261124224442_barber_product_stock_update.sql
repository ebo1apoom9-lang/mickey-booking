
create or replace function public.barber_update_product_stock(
  p_product_id uuid,
  p_stock integer
)
returns table (
  product_id uuid,
  stock integer,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor uuid := auth.uid();
  v_role text;
  v_old_stock integer;
  v_updated_at timestamptz;
begin
  if v_actor is null then
    raise exception 'Authentication required';
  end if;

  if p_stock is null or p_stock < 0 then
    raise exception 'Stock must be a non-negative integer';
  end if;

  select p.role
    into v_role
    from public.profiles p
   where p.id = v_actor
     and p.is_active = true;

  if v_role is null or v_role not in ('owner', 'barber') then
    raise exception 'Only active owner or barber accounts can update stock';
  end if;

  select pr.stock
    into v_old_stock
    from public.products pr
   where pr.id = p_product_id
     and pr.is_active = true
   for update;

  if not found then
    raise exception 'Product not found or inactive';
  end if;

  update public.products pr
     set stock = p_stock,
         updated_at = now()
   where pr.id = p_product_id
   returning pr.updated_at into v_updated_at;

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, details)
  values (
    v_actor,
    'product_stock_updated',
    'product',
    p_product_id::text,
    jsonb_build_object('old_stock', v_old_stock, 'new_stock', p_stock)
  );

  return query
  select p_product_id, p_stock, v_updated_at;
end;
$$;

revoke all on function public.barber_update_product_stock(uuid, integer) from public;
revoke all on function public.barber_update_product_stock(uuid, integer) from anon;
grant execute on function public.barber_update_product_stock(uuid, integer) to authenticated;
