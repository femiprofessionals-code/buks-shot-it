-- Story pages (16 Dec 2026): each published gallery can carry the venue, the place, the date
-- and a list of credits (venue, planner, florist, dress designer...), shown on its story page.

-- Credits: up to 30 entries of {"role": "...", "name": "...", "link": "https://..." (optional)}.
create function public.valid_credits(c jsonb) returns boolean
language sql immutable as $$
  select jsonb_typeof(c) = 'array'
     and jsonb_array_length(c) <= 30
     and not exists (
       select 1 from jsonb_array_elements(c) e
        where jsonb_typeof(e) <> 'object'
           or length(coalesce(e->>'role', '')) not between 1 and 80
           or length(coalesce(e->>'name', '')) not between 1 and 120
           or (e ? 'link' and e->>'link' <> '' and (e->>'link' !~ '^https://[^\s]+$' or length(e->>'link') > 300))
     );
$$;

alter table public.portfolio_galleries
  add column venue      text check (length(venue) <= 120),
  add column location   text check (length(location) <= 120),
  add column event_date date,
  add column credits    jsonb not null default '[]'::jsonb,
  add constraint portfolio_credits_valid check (public.valid_credits(credits));

-- The public view gains the story details (still published galleries only).
drop view public.public_portfolio;
create view public.public_portfolio with (security_invoker = true) as
select g.id as gallery_id, g.slug, g.title, g.category, g.description, g.featured as gallery_featured, g.sort as gallery_sort,
       g.venue, g.location, g.event_date, g.credits,
       p.id as photo_id, p.alt, p.width, p.height, p.variants, p.blur_data_url, p.featured as photo_featured, p.sort as photo_sort,
       (p.id = g.cover_photo_id) as is_cover
  from public.portfolio_galleries g
  join public.portfolio_photos p on p.gallery_id = g.id
 where g.published;
grant select on public.public_portfolio to anon, authenticated;

-- Lock down every function again (new functions are executable by everyone by default),
-- then grant back only what each role needs. Keep this block at the end of every migration.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.get_availability(date, date)                to anon, authenticated;
grant execute on function public.get_open_times(date, text, numeric)         to anon, authenticated;
grant execute on function public.request_booking(jsonb)                      to anon, authenticated;
grant execute on function public.submit_enquiry(jsonb)                       to anon, authenticated;
grant execute on function public.get_payment_page(text)                      to anon, authenticated;
grant execute on function public.approve_booking(uuid, integer)              to authenticated;
grant execute on function public.decline_booking(uuid, text)                 to authenticated;
grant execute on function public.reschedule_booking(uuid, timestamp)         to authenticated;
grant execute on function public.cancel_booking(uuid, text)                  to authenticated;
grant execute on function public.record_manual_payment(uuid, public.payment_kind, integer, text) to authenticated;
grant execute on function public.issue_payment_link(uuid)                    to authenticated;
grant execute on function public.reorder_portfolio_photos(uuid, uuid[])      to authenticated;
grant execute on function public.is_admin(), public.current_client_id(), public.can_view_gallery(uuid),
                  public.uses_capacity(public.booking_status, timestamptz), public.day_capacity(date),
                  public.holds_time(public.booking_status, timestamptz),
                  public.session_minutes(public.packages, numeric), public.valid_quantity(public.packages, numeric)
  to anon, authenticated;
-- Server-only (service role): Stripe and scheduled jobs.
grant execute on function public.checkout_details(text, public.payment_kind),
                  public.record_stripe_payment(text, text, jsonb, text, text, integer, uuid, public.payment_kind),
                  public.expire_holds()
  to service_role;
grant execute on function public.valid_credits(jsonb) to anon, authenticated;
