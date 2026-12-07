-- =====================================================================
-- Darkhan-Uul Children's Council — core schema
-- Every table in `public` has RLS enabled. Authorization helpers live in
-- the non-exposed `private` schema and never read user-editable metadata.
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;
create extension if not exists unaccent with schema extensions;

create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated, anon, service_role;

-- ---------------------------------------------------------------------
-- Enumerations
-- ---------------------------------------------------------------------
create type public.app_role as enum (
  'super_admin', 'council_admin', 'soum_admin', 'editor',
  'membership_reviewer', 'safeguarding_officer', 'member'
);
create type public.publication_status as enum ('draft', 'in_review', 'scheduled', 'published', 'archived');
create type public.application_status as enum ('submitted', 'under_review', 'info_requested', 'approved', 'declined', 'withdrawn');
create type public.registration_status as enum ('confirmed', 'waitlisted', 'cancelled');
create type public.feedback_status as enum ('received', 'in_review', 'responded', 'closed');
create type public.concern_status as enum ('new', 'acknowledged', 'referred', 'closed');
create type public.age_band as enum ('under_10', '10_12', '13_15', '16_18');
create type public.opportunity_kind as enum ('volunteer', 'project_call', 'membership_campaign', 'event_role', 'other');

-- ---------------------------------------------------------------------
-- Shared trigger: updated_at
-- ---------------------------------------------------------------------
create or replace function private.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------
-- Geography & councils
-- ---------------------------------------------------------------------
create table public.soums (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  name text not null check (char_length(name) between 2 and 60),
  council_name text not null,
  intro text,
  leadership jsonb not null default '[]'::jsonb check (jsonb_typeof(leadership) = 'array'),
  public_email text check (public_email is null or public_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  public_phone text check (public_phone is null or public_phone ~ '^[0-9+ ()-]{5,20}$'),
  facebook_url text check (facebook_url is null or facebook_url ~* '^https://'),
  area_km2 numeric(8,1),
  stats jsonb not null default '[]'::jsonb check (jsonb_typeof(stats) = 'array'),
  content_verified boolean not null default false,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on column public.soums.leadership is 'Only adult, approved leadership entries: [{"role": "...", "name": "..."}]. Never child members.';
comment on column public.soums.stats is 'Verified aggregate statistics only: [{"label": "...", "value": "...", "source": "..."}]';
create trigger soums_touch before update on public.soums for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------
-- Profiles & authorization (roles are NEVER stored in profile metadata)
-- ---------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text check (display_name is null or char_length(display_name) between 1 and 80),
  soum_id uuid references public.soums (id) on delete set null,
  age_band public.age_band,
  notify_email boolean not null default true,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_touch before update on public.profiles for each row execute function private.touch_updated_at();

create table public.user_roles (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  granted_by uuid references auth.users (id) on delete set null,
  granted_at timestamptz not null default now(),
  unique (user_id, role)
);
create index user_roles_user_idx on public.user_roles (user_id);

create table public.user_soum_scopes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  soum_id uuid not null references public.soums (id) on delete cascade,
  granted_by uuid references auth.users (id) on delete set null,
  granted_at timestamptz not null default now(),
  unique (user_id, soum_id)
);
create index user_soum_scopes_user_idx on public.user_soum_scopes (user_id);

-- Authorization helpers ------------------------------------------------
-- SECURITY DEFINER is required here so policies can consult user_roles
-- without recursive RLS evaluation. They live in the unexposed `private`
-- schema, take no user-controlled identifiers, and always use auth.uid().
create or replace function private.has_role(r public.app_role)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = r);
$$;

create or replace function private.has_any_role(rs public.app_role[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.user_roles ur where ur.user_id = (select auth.uid()) and ur.role = any (rs));
$$;

-- MFA assurance level from the verified JWT (aal2 = TOTP verified this session)
create or replace function private.is_aal2()
returns boolean language sql stable set search_path = '' as $$
  select coalesce((select auth.jwt()) ->> 'aal', 'aal1') = 'aal2';
$$;

-- Staff with MFA: any of the given roles AND aal2.
create or replace function private.staff(rs public.app_role[])
returns boolean language sql stable set search_path = '' as $$
  select private.is_aal2() and private.has_any_role(rs);
$$;

create or replace function private.in_soum_scope(s uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select s is not null and exists (
    select 1 from public.user_soum_scopes us where us.user_id = (select auth.uid()) and us.soum_id = s
  );
$$;

-- Content managers for a soum-scoped row: council/super admins and editors
-- everywhere; soum admins only within their scope.
create or replace function private.can_manage_content(s uuid)
returns boolean language sql stable set search_path = '' as $$
  select private.is_aal2() and (
    private.has_any_role(array['super_admin','council_admin','editor']::public.app_role[])
    or (private.has_role('soum_admin') and private.in_soum_scope(s))
  );
$$;

-- Publishing (moving to published) is restricted to admins, not editors.
create or replace function private.can_publish(s uuid)
returns boolean language sql stable set search_path = '' as $$
  select private.is_aal2() and (
    private.has_any_role(array['super_admin','council_admin']::public.app_role[])
    or (private.has_role('soum_admin') and private.in_soum_scope(s))
  );
$$;

revoke all on all functions in schema private from public;
grant execute on all functions in schema private to authenticated, anon, service_role;

-- New auth users get a profile and the `member` role only. Never staff roles.
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  insert into public.user_roles (user_id, role) values (new.id, 'member') on conflict do nothing;
  return new;
end $$;
revoke all on function private.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ---------------------------------------------------------------------
-- Consent records for publishing images of children (internal only)
-- ---------------------------------------------------------------------
create table public.publication_consents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 200),
  scope text not null check (char_length(scope) between 3 and 2000),
  obtained_from text not null check (obtained_from in ('guardian', 'participant_adult', 'school', 'organization')),
  document_reference text check (document_reference is null or char_length(document_reference) <= 200),
  obtained_at date not null,
  expires_at date,
  revoked_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (expires_at is null or expires_at >= obtained_at)
);
create trigger consents_touch before update on public.publication_consents for each row execute function private.touch_updated_at();

create or replace function private.consent_valid(c uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.publication_consents pc
    where pc.id = c and pc.revoked_at is null and (pc.expires_at is null or pc.expires_at >= current_date)
  );
$$;
grant execute on function private.consent_valid(uuid) to authenticated, anon;

-- ---------------------------------------------------------------------
-- Media library (public bucket objects only; private files elsewhere)
-- ---------------------------------------------------------------------
create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  path text not null unique check (path ~ '^[a-z0-9/_.-]{3,200}$'),
  alt text not null check (char_length(alt) between 3 and 300),
  width int, height int,
  contains_children boolean not null default false,
  consent_id uuid references public.publication_consents (id) on delete restrict,
  credit text,
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (not contains_children or consent_id is not null)
);

-- ---------------------------------------------------------------------
-- News
-- ---------------------------------------------------------------------
create table public.news_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  name text not null check (char_length(name) between 2 and 60),
  sort_order smallint not null default 0
);

create table public.news_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,120}$'),
  title text not null check (char_length(title) between 3 and 200),
  excerpt text check (excerpt is null or char_length(excerpt) <= 400),
  body_html text not null default '' check (char_length(body_html) <= 200000),
  body_json jsonb,
  cover_media_id uuid references public.media_assets (id) on delete set null,
  gallery uuid[] not null default '{}',
  category_id uuid references public.news_categories (id) on delete set null,
  soum_id uuid references public.soums (id) on delete set null,
  tags text[] not null default '{}' check (cardinality(tags) <= 12),
  status public.publication_status not null default 'draft',
  featured boolean not null default false,
  publish_at timestamptz,
  author_id uuid references auth.users (id) on delete set null,
  author_display text check (author_display is null or char_length(author_display) <= 80),
  approved_by uuid references auth.users (id) on delete set null,
  approved_at timestamptz,
  seo_title text check (seo_title is null or char_length(seo_title) <= 70),
  seo_description text check (seo_description is null or char_length(seo_description) <= 170),
  search tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(excerpt, '')), 'B') ||
    setweight(to_tsvector('simple', regexp_replace(coalesce(body_html, ''), '<[^>]+>', ' ', 'g')), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status not in ('published', 'scheduled') or (publish_at is not null and approved_at is not null))
);
create index news_posts_public_idx on public.news_posts (status, publish_at desc);
create index news_posts_search_idx on public.news_posts using gin (search);
create index news_posts_soum_idx on public.news_posts (soum_id);
create index news_posts_category_idx on public.news_posts (category_id);
create trigger news_touch before update on public.news_posts for each row execute function private.touch_updated_at();

create table public.news_revisions (
  id bigint generated always as identity primary key,
  post_id uuid not null references public.news_posts (id) on delete cascade,
  title text not null,
  excerpt text,
  body_html text not null,
  status public.publication_status not null,
  edited_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index news_revisions_post_idx on public.news_revisions (post_id, created_at desc);

create or replace function private.news_revision()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.title is distinct from old.title or new.body_html is distinct from old.body_html
     or new.excerpt is distinct from old.excerpt or new.status is distinct from old.status then
    insert into public.news_revisions (post_id, title, excerpt, body_html, status, edited_by)
    values (new.id, new.title, new.excerpt, new.body_html, new.status, (select auth.uid()));
  end if;
  return new;
end $$;
revoke all on function private.news_revision() from public, anon, authenticated;
create trigger news_revision_trg after insert or update on public.news_posts
  for each row execute function private.news_revision();

-- Public visibility rule shared by publishable content
create or replace function private.is_live(st public.publication_status, at timestamptz)
returns boolean language sql stable set search_path = '' as $$
  select st in ('published', 'scheduled') and at is not null and at <= now();
$$;

-- ---------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,120}$'),
  title text not null check (char_length(title) between 3 and 200),
  summary text check (summary is null or char_length(summary) <= 400),
  body_html text not null default '' check (char_length(body_html) <= 100000),
  location_name text check (location_name is null or char_length(location_name) <= 200),
  soum_id uuid references public.soums (id) on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  registration_enabled boolean not null default false,
  registration_opens_at timestamptz,
  registration_deadline timestamptz,
  capacity int check (capacity is null or capacity between 1 and 10000),
  waitlist_enabled boolean not null default true,
  cover_media_id uuid references public.media_assets (id) on delete set null,
  status public.publication_status not null default 'draft',
  publish_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at),
  check (registration_deadline is null or registration_opens_at is null or registration_deadline >= registration_opens_at)
);
create index events_public_idx on public.events (status, starts_at);
create index events_soum_idx on public.events (soum_id);
create trigger events_touch before update on public.events for each row execute function private.touch_updated_at();

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  status public.registration_status not null,
  created_at timestamptz not null default now(),
  cancelled_at timestamptz,
  unique (event_id, user_id)
);
create index event_registrations_event_idx on public.event_registrations (event_id, status, created_at);
create index event_registrations_user_idx on public.event_registrations (user_id);

-- ---------------------------------------------------------------------
-- Projects & opportunities
-- ---------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,120}$'),
  title text not null check (char_length(title) between 3 and 200),
  summary text check (summary is null or char_length(summary) <= 400),
  body_html text not null default '' check (char_length(body_html) <= 100000),
  soum_id uuid references public.soums (id) on delete set null,
  year smallint check (year is null or year between 2000 and 2100),
  featured boolean not null default false,
  cover_media_id uuid references public.media_assets (id) on delete set null,
  status public.publication_status not null default 'draft',
  publish_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index projects_soum_idx on public.projects (soum_id);
create trigger projects_touch before update on public.projects for each row execute function private.touch_updated_at();

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,120}$'),
  title text not null check (char_length(title) between 3 and 200),
  summary text check (summary is null or char_length(summary) <= 400),
  body_html text not null default '' check (char_length(body_html) <= 100000),
  kind public.opportunity_kind not null default 'other',
  soum_id uuid references public.soums (id) on delete set null,
  deadline timestamptz,
  age_bands public.age_band[] not null default '{}',
  status public.publication_status not null default 'draft',
  publish_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index opportunities_soum_idx on public.opportunities (soum_id);
create trigger opportunities_touch before update on public.opportunities for each row execute function private.touch_updated_at();

-- ---------------------------------------------------------------------
-- Membership
-- ---------------------------------------------------------------------
create table public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  soum_id uuid not null references public.soums (id) on delete restrict,
  display_name text not null check (char_length(display_name) between 1 and 80),
  age_band public.age_band not null,
  school text check (school is null or char_length(school) <= 120),
  interests text[] not null default '{}' check (cardinality(interests) between 1 and 8),
  motivation text not null check (char_length(motivation) between 20 and 2000),
  contact_method text not null check (contact_method in ('account', 'email', 'guardian_phone')),
  contact_value text check (contact_value is null or char_length(contact_value) <= 120),
  guardian_consent boolean not null,
  consent_version text not null,
  status public.application_status not null default 'submitted',
  applicant_message text check (applicant_message is null or char_length(applicant_message) <= 1000),
  reviewer_id uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (guardian_consent or age_band = '16_18')
);
-- Only one open application per user
create unique index membership_one_open_idx on public.membership_applications (user_id)
  where status in ('submitted', 'under_review', 'info_requested');
create index membership_soum_idx on public.membership_applications (soum_id, status);
create trigger membership_touch before update on public.membership_applications for each row execute function private.touch_updated_at();

-- Internal reviewer notes are kept apart so applicants can never read them.
create table public.membership_review_notes (
  id bigint generated always as identity primary key,
  application_id uuid not null references public.membership_applications (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  note text not null check (char_length(note) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index membership_review_notes_app_idx on public.membership_review_notes (application_id);

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  soum_id uuid not null references public.soums (id) on delete restrict,
  application_id uuid references public.membership_applications (id) on delete set null,
  active boolean not null default true,
  since date not null default current_date,
  ended_at date,
  created_at timestamptz not null default now()
);
create index memberships_soum_idx on public.memberships (soum_id);

-- ---------------------------------------------------------------------
-- Feedback (ordinary) and restricted safeguarding concerns
-- ---------------------------------------------------------------------
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  tracking_hash text not null unique,
  category text not null check (category in ('idea', 'event', 'website', 'council', 'other')),
  message text not null check (char_length(message) between 10 and 3000),
  contact_method text check (contact_method is null or contact_method in ('email', 'phone')),
  contact_value text check (contact_value is null or char_length(contact_value) <= 120),
  soum_id uuid references public.soums (id) on delete set null,
  user_id uuid references auth.users (id) on delete set null,
  status public.feedback_status not null default 'received',
  public_response text check (public_response is null or char_length(public_response) <= 2000),
  internal_note text check (internal_note is null or char_length(internal_note) <= 2000),
  handled_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index feedback_status_idx on public.feedback (status, created_at desc);
create trigger feedback_touch before update on public.feedback for each row execute function private.touch_updated_at();

create table public.feedback_attachments (
  id uuid primary key default gen_random_uuid(),
  feedback_id uuid not null references public.feedback (id) on delete cascade,
  object_path text not null unique,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes int not null check (size_bytes between 1 and 5242880),
  scan_status text not null default 'quarantined' check (scan_status in ('quarantined', 'clean', 'rejected')),
  created_at timestamptz not null default now()
);

create table public.restricted_concerns (
  id uuid primary key default gen_random_uuid(),
  reference_hash text not null unique,
  concern_type text not null check (concern_type in ('safety', 'bullying', 'online', 'wellbeing', 'other')),
  description text not null check (char_length(description) between 10 and 4000),
  reporter_role text check (reporter_role in ('self', 'friend', 'adult', 'anonymous')),
  contact_value text check (contact_value is null or char_length(contact_value) <= 120),
  status public.concern_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger concerns_touch before update on public.restricted_concerns for each row execute function private.touch_updated_at();

create table public.concern_access_grants (
  id bigint generated always as identity primary key,
  concern_id uuid not null references public.restricted_concerns (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  granted_by uuid references auth.users (id) on delete set null,
  granted_at timestamptz not null default now(),
  unique (concern_id, user_id)
);

create table public.concern_notes (
  id bigint generated always as identity primary key,
  concern_id uuid not null references public.restricted_concerns (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  note text not null check (char_length(note) between 1 and 4000),
  created_at timestamptz not null default now()
);

create or replace function private.can_access_concern(c uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select private.is_aal2() and (
    private.has_role('safeguarding_officer')
    or exists (select 1 from public.concern_access_grants g where g.concern_id = c and g.user_id = (select auth.uid()))
  );
$$;
grant execute on function private.can_access_concern(uuid) to authenticated;

-- ---------------------------------------------------------------------
-- Resources, announcements, partners, notifications, knowledge, settings
-- ---------------------------------------------------------------------
create table public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 200),
  description text check (description is null or char_length(description) <= 600),
  category text not null default 'general' check (category in ('general', 'guide', 'policy', 'report', 'template')),
  file_path text check (file_path is null or file_path ~ '^[a-z0-9/_.-]{3,200}$'),
  external_url text check (external_url is null or external_url ~* '^https://'),
  status public.publication_status not null default 'draft',
  publish_at timestamptz,
  is_transparency boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (file_path is not null or external_url is not null)
);
create trigger resources_touch before update on public.resources for each row execute function private.touch_updated_at();

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null check (char_length(message) between 3 and 280),
  link_url text check (link_url is null or link_url ~ '^(/|https://)'),
  level text not null default 'info' check (level in ('info', 'important')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  active boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 160),
  logo_path text,
  url text check (url is null or url ~* '^https://'),
  approved boolean not null default false,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) <= 160),
  body text check (body is null or char_length(body) <= 1000),
  link text check (link is null or link ~ '^/'),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

create table public.ai_public_knowledge (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 200),
  content text not null check (char_length(content) between 10 and 8000),
  source_url text not null check (source_url ~ '^(/|https://)'),
  status public.publication_status not null default 'draft',
  search tsvector generated always as (
    setweight(to_tsvector('simple', coalesce(title, '')), 'A') || setweight(to_tsvector('simple', coalesce(content, '')), 'B')
  ) stored,
  updated_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index ai_knowledge_search_idx on public.ai_public_knowledge using gin (search);
create trigger ai_knowledge_touch before update on public.ai_public_knowledge for each row execute function private.touch_updated_at();

create table public.site_settings (
  key text primary key check (key ~ '^[a-z0-9_.]{2,60}$'),
  value jsonb not null,
  is_public boolean not null default true,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.feature_flags (
  key text primary key check (key ~ '^[a-z0-9_]{2,60}$'),
  enabled boolean not null default false,
  description text not null,
  locked boolean not null default false,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);
comment on column public.feature_flags.locked is 'Locked flags can only be changed via a reviewed migration (e.g. safeguarding reporting).';

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users (id) on delete set null,
  action text not null check (char_length(action) <= 80),
  entity_type text not null check (char_length(entity_type) <= 60),
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id);

-- Private: durable rate limiting and server-to-database shared secret
create table private.rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (bucket, window_start)
);
create table private.app_config (
  key text primary key,
  value text not null
);
revoke all on all tables in schema private from public, anon, authenticated;
