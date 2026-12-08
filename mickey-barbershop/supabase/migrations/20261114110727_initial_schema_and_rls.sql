
create extension if not exists btree_gist with schema extensions;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('owner','barber')),
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  price_thb integer not null check (price_thb >= 0),
  duration_minutes integer not null check (duration_minutes > 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  notes text,
  favorite_barber_id uuid references public.profiles(id) on delete set null,
  marketing_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (phone)
);

create table public.barber_weekly_days_off (
  id uuid primary key default gen_random_uuid(),
  barber_id uuid not null references public.profiles(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  created_at timestamptz not null default now(),
  unique (barber_id, weekday)
);

create table public.barber_time_blocks (
  id uuid primary key default gen_random_uuid(),
  barber_id uuid not null references public.profiles(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  reason text,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  barber_id uuid not null references public.profiles(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  service_name_snapshot text not null,
  price_thb_snapshot integer not null check (price_thb_snapshot >= 0),
  duration_minutes_snapshot integer not null check (duration_minutes_snapshot > 0),
  status text not null default 'Confirmed'
    check (status in ('Confirmed','Checked In','In Progress','Completed','Cancelled','No Show')),
  is_late boolean not null default false,
  source text not null default 'Online' check (source in ('Online','Walk-in')),
  payment_status text not null default 'Unpaid' check (payment_status in ('Unpaid','Paid','Refunded')),
  checked_in_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancelled_by uuid references public.profiles(id) on delete set null,
  cancellation_reason text,
  internal_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  constraint bookings_no_overlap
    exclude using gist (
      barber_id with =,
      tstzrange(starts_at, ends_at, '[)') with &&
    )
    where (status in ('Confirmed','Checked In','In Progress'))
);

create index bookings_starts_at_idx on public.bookings(starts_at);
create index bookings_barber_starts_at_idx on public.bookings(barber_id, starts_at);
create index bookings_customer_idx on public.bookings(customer_id, starts_at desc);
create index time_blocks_barber_range_idx on public.barber_time_blocks using gist
  (barber_id, tstzrange(starts_at, ends_at, '[)'));

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid references public.profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete cascade,
  channel text not null default 'dashboard' check (channel in ('dashboard','line','email')),
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'owner' and p.is_active = true
  );
$$;

create or replace function private.is_active_barber()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'barber' and p.is_active = true
  );
$$;

revoke all on function private.is_owner() from public, anon;
revoke all on function private.is_active_barber() from public, anon;
grant execute on function private.is_owner() to authenticated;
grant execute on function private.is_active_barber() to authenticated;

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.customers enable row level security;
alter table public.barber_weekly_days_off enable row level security;
alter table public.barber_time_blocks enable row level security;
alter table public.bookings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.notifications enable row level security;

create policy "profiles_read_staff" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or (select private.is_owner()) or (select private.is_active_barber()));

create policy "profiles_owner_manage" on public.profiles
for all to authenticated
using ((select private.is_owner()))
with check ((select private.is_owner()));

create policy "services_read_active" on public.services
for select to anon, authenticated using (is_active = true);

create policy "services_owner_manage" on public.services
for all to authenticated
using ((select private.is_owner()))
with check ((select private.is_owner()));

create policy "customers_staff_read" on public.customers
for select to authenticated
using ((select private.is_owner()) or (select private.is_active_barber()));

create policy "customers_owner_manage" on public.customers
for all to authenticated
using ((select private.is_owner()))
with check ((select private.is_owner()));

create policy "days_off_staff_read" on public.barber_weekly_days_off
for select to authenticated
using ((select private.is_owner()) or barber_id = (select auth.uid()));

create policy "days_off_owner_manage" on public.barber_weekly_days_off
for all to authenticated
using ((select private.is_owner()))
with check ((select private.is_owner()));

create policy "days_off_barber_manage_own" on public.barber_weekly_days_off
for all to authenticated
using (barber_id = (select auth.uid()) and (select private.is_active_barber()))
with check (barber_id = (select auth.uid()) and (select private.is_active_barber()));

create policy "blocks_staff_read" on public.barber_time_blocks
for select to authenticated
using ((select private.is_owner()) or barber_id = (select auth.uid()) or (select private.is_active_barber()));

create policy "blocks_owner_manage" on public.barber_time_blocks
for all to authenticated
using ((select private.is_owner()))
with check ((select private.is_owner()));

create policy "blocks_barber_manage_own" on public.barber_time_blocks
for all to authenticated
using (barber_id = (select auth.uid()) and (select private.is_active_barber()))
with check (barber_id = (select auth.uid()) and (select private.is_active_barber()));

create policy "bookings_staff_read" on public.bookings
for select to authenticated
using ((select private.is_owner()) or barber_id = (select auth.uid()) or (select private.is_active_barber()));

create policy "bookings_owner_manage" on public.bookings
for all to authenticated
using ((select private.is_owner()))
with check ((select private.is_owner()));

create policy "bookings_barber_update_own" on public.bookings
for update to authenticated
using (barber_id = (select auth.uid()) and (select private.is_active_barber()))
with check (barber_id = (select auth.uid()) and (select private.is_active_barber()));

create policy "audit_owner_read" on public.audit_logs
for select to authenticated using ((select private.is_owner()));

create policy "notifications_staff_read_own" on public.notifications
for select to authenticated
using ((select private.is_owner()) or recipient_id = (select auth.uid()));

create policy "notifications_staff_update_own" on public.notifications
for update to authenticated
using (recipient_id = (select auth.uid()) or (select private.is_owner()))
with check (recipient_id = (select auth.uid()) or (select private.is_owner()));

insert into public.services (name, description, price_thb, duration_minutes, sort_order)
values
  ('Haircut, wash, style', 'ตัดผม สระ และจัดแต่งทรง', 650, 60, 1),
  ('Kids haircut', 'ตัดผมเด็ก', 400, 60, 2),
  ('Hot shave', 'โกนหนวดด้วยผ้าร้อน', 500, 60, 3),
  ('Grey coverage (black/brown)', 'ปิดผมขาว สีดำ/น้ำตาล', 1200, 60, 4),
  ('Full Service', 'ตัดผม สระ จัดแต่งทรง และโกนหนวด', 900, 120, 5)
on conflict (name) do nothing;
