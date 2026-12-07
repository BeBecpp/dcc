-- A membership with no soum belongs to the aimag-level council.
alter table public.memberships alter column soum_id drop not null;
alter table public.memberships add column if not exists term text check (term is null or char_length(term) <= 20);
comment on column public.memberships.soum_id is 'NULL = aimag-level Children''s Council';

-- Existing 2026–2027 members imported from the council's roster.
insert into public.memberships (user_id, soum_id, term, since)
select u.id, null, '2026–2027', current_date
from auth.users u
where u.raw_app_meta_data->>'imported_from' = 'members_2026_2027'
on conflict (user_id) do nothing;
