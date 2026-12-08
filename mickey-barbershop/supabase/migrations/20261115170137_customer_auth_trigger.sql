CREATE OR REPLACE FUNCTION private.handle_new_customer()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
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
  on conflict (auth_user_id) where auth_user_id is not null do update
    set email = excluded.email, updated_at = now();

  return new;
end;
$function$;