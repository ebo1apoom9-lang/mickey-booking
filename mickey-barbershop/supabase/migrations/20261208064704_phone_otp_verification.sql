alter table public.profiles
  add column if not exists phone_verified_at timestamptz;

alter table public.customers
  add column if not exists phone_verified_at timestamptz;

create table if not exists public.phone_otp_challenges (
  user_id uuid primary key references auth.users(id) on delete cascade,
  phone_e164 text not null,
  otp_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0 check (attempts >= 0 and attempts <= 5),
  sent_at timestamptz not null,
  window_started_at timestamptz not null,
  sends_in_window integer not null default 1 check (sends_in_window >= 1),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.phone_otp_challenges enable row level security;
revoke all on public.phone_otp_challenges from anon, authenticated, public;
grant all on public.phone_otp_challenges to service_role;

create or replace function public.issue_phone_otp_challenge(
  p_user_id uuid,
  p_phone_e164 text,
  p_otp_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.phone_otp_challenges%rowtype;
  v_now timestamptz := now();
  v_window_start timestamptz;
  v_sends integer;
begin
  if p_user_id is null or p_phone_e164 !~ '^\+66[0-9]{9}$' or p_otp_hash is null or length(p_otp_hash) < 32 then
    raise exception 'INVALID_OTP_REQUEST' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user_id::text, 0));

  select * into v_row
  from public.phone_otp_challenges
  where user_id = p_user_id
  for update;

  if found then
    if v_row.sent_at > v_now - interval '60 seconds' then
      raise exception 'OTP_RESEND_WAIT' using errcode = 'P0001';
    end if;

    if v_row.window_started_at > v_now - interval '15 minutes' then
      v_window_start := v_row.window_started_at;
      v_sends := v_row.sends_in_window;
      if v_sends >= 3 then
        raise exception 'OTP_RATE_LIMIT' using errcode = 'P0001';
      end if;
      v_sends := v_sends + 1;
    else
      v_window_start := v_now;
      v_sends := 1;
    end if;

    update public.phone_otp_challenges
    set phone_e164 = p_phone_e164,
        otp_hash = p_otp_hash,
        expires_at = v_now + interval '5 minutes',
        attempts = 0,
        sent_at = v_now,
        window_started_at = v_window_start,
        sends_in_window = v_sends,
        verified_at = null,
        updated_at = v_now
    where user_id = p_user_id;
  else
    insert into public.phone_otp_challenges (
      user_id, phone_e164, otp_hash, expires_at, attempts,
      sent_at, window_started_at, sends_in_window, created_at, updated_at
    ) values (
      p_user_id, p_phone_e164, p_otp_hash, v_now + interval '5 minutes', 0,
      v_now, v_now, 1, v_now, v_now
    );
  end if;

  return jsonb_build_object('ok', true, 'expires_at', v_now + interval '5 minutes');
end;
$$;

create or replace function public.verify_phone_otp_challenge(
  p_user_id uuid,
  p_phone_e164 text,
  p_otp_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row public.phone_otp_challenges%rowtype;
begin
  if p_user_id is null or p_phone_e164 is null or p_otp_hash is null then
    raise exception 'INVALID_OTP_REQUEST' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user_id::text, 0));

  select * into v_row
  from public.phone_otp_challenges
  where user_id = p_user_id
  for update;

  if not found or v_row.phone_e164 <> p_phone_e164 then
    return jsonb_build_object('ok', false, 'reason', 'NOT_FOUND');
  end if;

  if v_row.verified_at is not null then
    return jsonb_build_object('ok', false, 'reason', 'ALREADY_USED');
  end if;

  if v_row.expires_at <= now() then
    update public.phone_otp_challenges set otp_hash = '', updated_at = now() where user_id = p_user_id;
    return jsonb_build_object('ok', false, 'reason', 'EXPIRED');
  end if;

  if v_row.attempts >= 5 then
    return jsonb_build_object('ok', false, 'reason', 'TOO_MANY_ATTEMPTS');
  end if;

  if v_row.otp_hash <> p_otp_hash then
    update public.phone_otp_challenges
    set attempts = attempts + 1, updated_at = now()
    where user_id = p_user_id;
    return jsonb_build_object('ok', false, 'reason', 'INVALID', 'attempts_remaining', 4 - v_row.attempts);
  end if;

  update public.phone_otp_challenges
  set otp_hash = '', verified_at = now(), updated_at = now()
  where user_id = p_user_id;

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.issue_phone_otp_challenge(uuid, text, text) from public, anon, authenticated;
revoke all on function public.verify_phone_otp_challenge(uuid, text, text) from public, anon, authenticated;
grant execute on function public.issue_phone_otp_challenge(uuid, text, text) to service_role;
grant execute on function public.verify_phone_otp_challenge(uuid, text, text) to service_role;

create or replace function public.reset_phone_verification_on_phone_change()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.phone is distinct from old.phone then
    new.phone_verified_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_reset_phone_verification on public.profiles;
create trigger profiles_reset_phone_verification
before update of phone on public.profiles
for each row execute function public.reset_phone_verification_on_phone_change();

drop trigger if exists customers_reset_phone_verification on public.customers;
create trigger customers_reset_phone_verification
before update of phone on public.customers
for each row execute function public.reset_phone_verification_on_phone_change();

comment on column public.profiles.phone_verified_at is 'Set only by the trusted OTP verification backend after successful SMS verification.';
comment on column public.customers.phone_verified_at is 'Set only by the trusted OTP verification backend after successful SMS verification.';
