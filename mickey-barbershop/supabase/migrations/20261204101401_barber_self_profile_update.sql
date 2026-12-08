-- Allow active barbers to update only their own profile row.
-- The WITH CHECK clause prevents changing the account role or ownership.
create policy "profiles_barber_update_own"
on public.profiles
for update
to authenticated
using (
  id = (select auth.uid())
  and role = 'barber'
  and is_active = true
)
with check (
  id = (select auth.uid())
  and role = 'barber'
  and is_active = true
);
