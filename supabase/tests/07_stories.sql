-- Story details tests (16 Dec 2026). Runs after 06_payments.sql.
\set ON_ERROR_STOP on
reset role;

insert into public.portfolio_galleries (id, slug, title, category, permission_confirmed)
values ('7a000000-0000-0000-0000-000000000001', 'story-test', 'Ada & Tom', 'wedding', true);

select public._check(public.valid_credits('[{"role":"Venue","name":"Villa Example","link":"https://example.com"},{"role":"Florist","name":"Petals"}]'),
                 'Credits: venue with a link and a florist without one are accepted');
select public._check(not public.valid_credits('{"role":"Venue"}'), 'Credits: must be a list');
select public._check(not public.valid_credits('[{"role":"Venue","name":""}]'), 'Credits: every entry needs a name');
select public._check(not public.valid_credits('[{"role":"Venue","name":"X","link":"javascript:alert(1)"}]'), 'Credits: links must be https (no script links)');
select public._check(not public.valid_credits('[{"role":"Venue","name":"X","link":"http://insecure.example"}]'), 'Credits: plain http links are refused');
select public._check(not public.valid_credits(('[' || repeat('{"role":"R","name":"N"},', 30) || '{"role":"R","name":"N"}]')::jsonb), 'Credits: at most 30 entries');
select public._expect_error($$update public.portfolio_galleries set credits = '[{"role":"Venue"}]' where slug = 'story-test'$$, 'portfolio_credits_valid', 'Credits: invalid lists are refused by the table');

update public.portfolio_galleries
   set venue = 'Villa Example', location = 'Lake Como', event_date = '2027-06-12',
       credits = '[{"role":"Venue","name":"Villa Example","link":"https://example.com"}]'
 where slug = 'story-test';
insert into public.portfolio_photos (id, gallery_id, storage_key, width, height, alt, original_key, variants)
values ('7a000000-0000-0000-0000-0000000000a1', '7a000000-0000-0000-0000-000000000001', 'portfolio/story-test/a', 1600, 1067, 'A test photograph', 'originals/x',
        '[{"w":640,"h":427,"format":"webp","key":"portfolio/x-640.webp"},{"w":1600,"h":1067,"format":"jpeg","key":"portfolio/x.jpg"}]');

set role anon;
select public._check((select count(*) from public.public_portfolio where slug = 'story-test') = 0, 'Story: unpublished stories stay hidden');
reset role;
update public.portfolio_galleries set published = true where slug = 'story-test';
set role anon;
select public._check((select venue = 'Villa Example' and location = 'Lake Como' and event_date = '2027-06-12' and credits->0->>'role' = 'Venue'
                        from public.public_portfolio where slug = 'story-test' limit 1),
                 'Story: visitors see the venue, place, date and credits once published');
reset role;
