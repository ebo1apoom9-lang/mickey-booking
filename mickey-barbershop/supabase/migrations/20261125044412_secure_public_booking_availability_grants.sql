revoke all on function public.get_public_booking_availability(date) from public;
revoke all on function public.get_public_booking_availability(date) from anon;
grant execute on function public.get_public_booking_availability(date) to authenticated;