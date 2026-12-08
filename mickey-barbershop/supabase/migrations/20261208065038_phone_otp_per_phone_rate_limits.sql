create table if not exists public.phone_otp_send_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  phone_e164 text not null,
  sent_at timestamptz not null default now()
);

create index if not exists phone_otp_send_events_phone_sent_at_idx
  on public.phone_otp_send_events (phone_e164, sent_at desc);
create index if not exists phone_otp_send_events_user_sent_at_idx
  on public.phone_otp_send_events (user_id, sent_at desc);

alter table public.phone_otp_send_events enable row level security;
revoke all on public.phone_otp_send_events from public, anon, authenticated;
grant all on public.phone_otp_send_events to service_role;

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
  v_recent_count integer;
  v_last_sent timestamptz;
begin
  if p_user_id is null or p_phone_e164 !~ '^\+66[0-9]{9}$' or p_otp_hash is null or length(p_otp_hash) < 32 then
    raise exception 'INVALID_OTP_REQUEST' using errcode = '22023';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_user_id::text, 0));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_phone_e164, 0));

  select count(*)::integer, max(sent_at)
    into v_recent_count, v_last_sent
  from public.phone_otp_send_events
  where sent_at > v_now - interval '15 minutes'
    and (user_id = p_user_id or phone_e164 = p_phone_e164);

  if coalesce(v_last_sent, '-infinity'::timestamptz) > v_now - interval '60 seconds' then
    raise exception 'OTP_RESEND_WAIT' using errcode = 'P0001';
  end if;
  if coalesce(v_recent_count, 0) >= 3 then
    raise exception 'OTP_RATE_LIMIT' using errcode = 'P0001';
  end if;

  select * into v_row
  from public.phone_otp_challenges
  where user_id = p_user_id
  for update;

  if found then
    update public.phone_otp_challenges
    set phone_e164 = p_phone_e164,
        otp_hash = p_otp_hash,
        expires_at = v_now + interval '5 minutes',
        attempts = 0,
        sent_at = v_now,
        window_started_at = coalesce(v_row.window_started_at, v_now),
        sends_in_window = coalesce(v_row.sends_in_window, 0) + 1,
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

  insert into public.phone_otp_send_events(user_id, phone_e164, sent_at)
  values (p_user_id, p_phone_e164, v_now);

  delete from public.phone_otp_send_events where sent_at < v_now - interval '1 day';

  return jsonb_build_object('ok', true, 'expires_at', v_now + interval '5 minutes');
end;
$$;

revoke all on function public.issue_phone_otp_challenge(uuid, text, text) from public, anon, authenticated;
grant execute on function public.issue_phone_otp_challenge(uuid, text, text) to service_role;
