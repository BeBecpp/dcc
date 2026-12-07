-- =====================================================================
-- Row Level Security, grants, workflow triggers, RPCs, storage policies
-- =====================================================================

-- ---------------------------------------------------------------------
-- Enable RLS on every exposed table
-- ---------------------------------------------------------------------
do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
    execute format('alter table public.%I force row level security', t.tablename);
  end loop;
end $$;

-- Explicit grants (RLS still decides rows). anon only reads public content tables.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.soums, public.news_categories, public.news_posts, public.media_assets,
  public.events, public.projects, public.opportunities, public.resources, public.announcements,
  public.partners, public.ai_public_knowledge, public.site_settings, public.feature_flags
  to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ---------------------------------------------------------------------
-- Generic audit trigger (records WHO did WHAT to WHICH row, never payloads)
-- ---------------------------------------------------------------------
create or replace function private.audit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  changed text[];
  rid text;
begin
  if tg_op = 'UPDATE' then
    select array_agg(n.key order by n.key) into changed
    from jsonb_each(to_jsonb(new)) n
    where n.key not in ('updated_at', 'search') and (to_jsonb(old) -> n.key) is distinct from n.value;
    if changed is null then return new; end if;
  end if;
  rid := coalesce(to_jsonb(new) ->> 'id', to_jsonb(old) ->> 'id');
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values ((select auth.uid()), lower(tg_op), tg_table_name, rid,
          case when changed is null then '{}'::jsonb else jsonb_build_object('fields', to_jsonb(changed)) end);
  return coalesce(new, old);
end $$;
revoke all on function private.audit() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['user_roles','user_soum_scopes','soums','publication_consents','media_assets',
    'news_posts','news_categories','events','projects','opportunities','membership_applications','memberships',
    'feedback','restricted_concerns','concern_access_grants','resources','announcements','partners',
    'ai_public_knowledge','site_settings','feature_flags','event_registrations'] loop
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function private.audit()', t || '_audit', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- soums
-- ---------------------------------------------------------------------
create policy soums_read on public.soums for select to anon, authenticated using (true);
create policy soums_update on public.soums for update to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]) or (private.staff(array['soum_admin']::public.app_role[]) and private.in_soum_scope(id)))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]) or (private.staff(array['soum_admin']::public.app_role[]) and private.in_soum_scope(id)));
create policy soums_insert on public.soums for insert to authenticated
  with check (private.staff(array['super_admin']::public.app_role[]));
create policy soums_delete on public.soums for delete to authenticated
  using (private.staff(array['super_admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
create policy profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or private.staff(array['super_admin','council_admin','membership_reviewer']::public.app_role[]));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- user_roles / user_soum_scopes: only super admins (with MFA) manage roles
-- ---------------------------------------------------------------------
create policy user_roles_read on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()) or private.staff(array['super_admin']::public.app_role[]));
create policy user_roles_insert on public.user_roles for insert to authenticated
  with check (private.staff(array['super_admin']::public.app_role[]));
create policy user_roles_delete on public.user_roles for delete to authenticated
  using (private.staff(array['super_admin']::public.app_role[]));

create or replace function private.protect_last_super_admin()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'super_admin' and (select count(*) from public.user_roles where role = 'super_admin') <= 1 then
    raise exception 'cannot remove the last super_admin';
  end if;
  return old;
end $$;
revoke all on function private.protect_last_super_admin() from public, anon, authenticated;
create trigger user_roles_last_super before delete on public.user_roles
  for each row execute function private.protect_last_super_admin();

create policy scopes_read on public.user_soum_scopes for select to authenticated
  using (user_id = (select auth.uid()) or private.staff(array['super_admin','council_admin']::public.app_role[]));
create policy scopes_insert on public.user_soum_scopes for insert to authenticated
  with check (private.staff(array['super_admin']::public.app_role[]));
create policy scopes_delete on public.user_soum_scopes for delete to authenticated
  using (private.staff(array['super_admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- publication consents & media
-- ---------------------------------------------------------------------
create policy consents_read on public.publication_consents for select to authenticated
  using (private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]));
create policy consents_insert on public.publication_consents for insert to authenticated
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]));
create policy consents_update on public.publication_consents for update to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]));

create policy media_public_read on public.media_assets for select to anon, authenticated
  using (not contains_children or private.consent_valid(consent_id)
         or private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]));
create policy media_insert on public.media_assets for insert to authenticated
  with check (private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]));
create policy media_update on public.media_assets for update to authenticated
  using (private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]));
create policy media_delete on public.media_assets for delete to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- Publishable content: news, events, projects, opportunities, resources
-- Editors draft; admins (or scoped soum admins) publish.
-- ---------------------------------------------------------------------
create or replace function private.stamp_approval()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status in ('published', 'scheduled')
     and (tg_op = 'INSERT' or old.status not in ('published', 'scheduled')) then
    new.publish_at := coalesce(new.publish_at, now());
    if tg_table_name = 'news_posts' then
      new.approved_by := (select auth.uid());
      new.approved_at := now();
    end if;
  end if;
  return new;
end $$;

do $$
declare t text;
begin
  foreach t in array array['news_posts','events','projects','opportunities','resources'] loop
    execute format('create trigger %I before insert or update on public.%I for each row execute function private.stamp_approval()', t || '_approval', t);

    execute format($p$create policy %I on public.%I for select to anon, authenticated
      using (private.is_live(status, publish_at))$p$, t || '_public_read', t);
    execute format($p$create policy %I on public.%I for select to authenticated
      using (private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]))$p$, t || '_staff_read', t);
    execute format($p$create policy %I on public.%I for insert to authenticated
      with check (private.can_manage_content(%s) and (status in ('draft','in_review') or private.can_publish(%s)))$p$,
      t || '_insert', t, case when t = 'resources' then 'null' else 'soum_id' end, case when t = 'resources' then 'null' else 'soum_id' end);
    execute format($p$create policy %I on public.%I for update to authenticated
      using (private.can_manage_content(%s))
      with check (private.can_manage_content(%s) and (status in ('draft','in_review','archived') or private.can_publish(%s)))$p$,
      t || '_update', t, case when t = 'resources' then 'null' else 'soum_id' end, case when t = 'resources' then 'null' else 'soum_id' end, case when t = 'resources' then 'null' else 'soum_id' end);
    execute format($p$create policy %I on public.%I for delete to authenticated
      using (private.can_publish(%s))$p$, t || '_delete', t, case when t = 'resources' then 'null' else 'soum_id' end);
  end loop;
end $$;

create policy news_categories_read on public.news_categories for select to anon, authenticated using (true);
create policy news_categories_write on public.news_categories for all to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]));

create policy news_revisions_read on public.news_revisions for select to authenticated
  using (private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- Event registrations: no public directory; writes go through RPCs
-- ---------------------------------------------------------------------
create policy registrations_read on public.event_registrations for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.staff(array['super_admin','council_admin']::public.app_role[])
    or (private.staff(array['soum_admin']::public.app_role[])
        and private.in_soum_scope((select e.soum_id from public.events e where e.id = event_id)))
  );
create policy registrations_staff_update on public.event_registrations for update to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]));

create or replace function public.register_for_event(p_event uuid)
returns public.registration_status
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  ev public.events%rowtype;
  taken int;
  existing public.event_registrations%rowtype;
  result public.registration_status;
begin
  if uid is null then raise exception 'auth_required' using errcode = '28000'; end if;
  -- Lock the event row so concurrent registrations serialize on capacity.
  select * into ev from public.events where id = p_event for update;
  if not found or not private.is_live(ev.status, ev.publish_at) then raise exception 'event_not_found'; end if;
  if not ev.registration_enabled then raise exception 'registration_closed'; end if;
  if ev.registration_opens_at is not null and now() < ev.registration_opens_at then raise exception 'registration_not_open'; end if;
  if (ev.registration_deadline is not null and now() > ev.registration_deadline) or now() > ev.starts_at then
    raise exception 'registration_closed';
  end if;

  select * into existing from public.event_registrations where event_id = p_event and user_id = uid;
  if found and existing.status <> 'cancelled' then return existing.status; end if;

  select count(*) into taken from public.event_registrations where event_id = p_event and status = 'confirmed';
  if ev.capacity is null or taken < ev.capacity then
    result := 'confirmed';
  elsif ev.waitlist_enabled then
    result := 'waitlisted';
  else
    raise exception 'event_full';
  end if;

  insert into public.event_registrations (event_id, user_id, status)
  values (p_event, uid, result)
  on conflict (event_id, user_id) do update set status = excluded.status, created_at = now(), cancelled_at = null;
  return result;
end $$;

create or replace function public.cancel_event_registration(p_event uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  ev public.events%rowtype;
  promote uuid;
begin
  if uid is null then raise exception 'auth_required' using errcode = '28000'; end if;
  select * into ev from public.events where id = p_event for update;
  if not found then raise exception 'event_not_found'; end if;
  update public.event_registrations set status = 'cancelled', cancelled_at = now()
    where event_id = p_event and user_id = uid and status <> 'cancelled';
  -- Promote the oldest waitlisted participant when a confirmed seat frees up.
  if ev.capacity is not null then
    select r.id into promote from public.event_registrations r
      where r.event_id = p_event and r.status = 'waitlisted' order by r.created_at limit 1;
    if promote is not null and (select count(*) from public.event_registrations where event_id = p_event and status = 'confirmed') < ev.capacity then
      update public.event_registrations set status = 'confirmed' where id = promote;
      insert into public.notifications (user_id, title, body, link)
        select r.user_id, 'Таны бүртгэл баталгаажлаа', 'Хүлээлгийн жагсаалтаас «' || ev.title || '» арга хэмжээнд бүртгэгдлээ.', '/account'
        from public.event_registrations r where r.id = promote;
    end if;
  end if;
end $$;

-- Aggregate availability only (never participant data)
create or replace function public.event_availability(p_event uuid)
returns table (capacity int, confirmed int, waitlisted int)
language sql stable security definer set search_path = '' as $$
  select e.capacity,
    (select count(*)::int from public.event_registrations r where r.event_id = e.id and r.status = 'confirmed'),
    (select count(*)::int from public.event_registrations r where r.event_id = e.id and r.status = 'waitlisted')
  from public.events e where e.id = p_event and private.is_live(e.status, e.publish_at);
$$;

-- ---------------------------------------------------------------------
-- Membership applications
-- ---------------------------------------------------------------------
create policy applications_read on public.membership_applications for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.staff(array['super_admin','council_admin','membership_reviewer']::public.app_role[])
    or (private.staff(array['soum_admin']::public.app_role[]) and private.in_soum_scope(soum_id))
  );
create policy applications_insert on public.membership_applications for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'submitted' and reviewer_id is null and decided_at is null and applicant_message is null);
create policy applications_update on public.membership_applications for update to authenticated
  using (user_id = (select auth.uid()) or private.staff(array['super_admin','council_admin','membership_reviewer']::public.app_role[]))
  with check (user_id = (select auth.uid()) or private.staff(array['super_admin','council_admin','membership_reviewer']::public.app_role[]));

create or replace function private.guard_application_update()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  reviewer boolean := private.staff(array['super_admin','council_admin','membership_reviewer']::public.app_role[]);
begin
  if new.user_id <> old.user_id or new.id <> old.id then raise exception 'immutable_fields'; end if;
  if not reviewer then
    -- Applicants may only withdraw, or answer an information request.
    if new.reviewer_id is distinct from old.reviewer_id or new.decided_at is distinct from old.decided_at
       or new.applicant_message is distinct from old.applicant_message then
      raise exception 'not_allowed';
    end if;
    if not (
      (new.status = 'withdrawn' and old.status in ('submitted','under_review','info_requested'))
      or (old.status = 'info_requested' and new.status = 'submitted')
    ) then
      raise exception 'invalid_transition';
    end if;
  else
    if new.status <> old.status then
      new.reviewer_id := (select auth.uid());
      if new.status in ('approved','declined') then new.decided_at := now(); end if;
    end if;
  end if;
  return new;
end $$;
revoke all on function private.guard_application_update() from public, anon, authenticated;
create trigger applications_guard before update on public.membership_applications
  for each row execute function private.guard_application_update();

create or replace function private.on_application_decided()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'approved' then
      insert into public.memberships (user_id, soum_id, application_id)
      values (new.user_id, new.soum_id, new.id)
      on conflict (user_id) do update set soum_id = excluded.soum_id, application_id = excluded.application_id, active = true, ended_at = null;
      insert into public.notifications (user_id, title, body, link)
      values (new.user_id, 'Гишүүнчлэлийн өргөдөл зөвшөөрөгдлөө', 'Хүүхдийн зөвлөлд тавтай морил!', '/account');
    elsif new.status = 'info_requested' then
      insert into public.notifications (user_id, title, body, link)
      values (new.user_id, 'Нэмэлт мэдээлэл хэрэгтэй байна', 'Өргөдлийн дэлгэрэнгүйг өөрийн хуудаснаас харна уу.', '/account');
    elsif new.status = 'declined' then
      insert into public.notifications (user_id, title, body, link)
      values (new.user_id, 'Өргөдлийн шийдвэр гарлаа', 'Дэлгэрэнгүйг өөрийн хуудаснаас харна уу.', '/account');
    end if;
  end if;
  return new;
end $$;
revoke all on function private.on_application_decided() from public, anon, authenticated;
create trigger applications_decided after update on public.membership_applications
  for each row execute function private.on_application_decided();

create policy review_notes_rw on public.membership_review_notes for all to authenticated
  using (private.staff(array['super_admin','council_admin','membership_reviewer']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin','membership_reviewer']::public.app_role[]) and author_id = (select auth.uid()));

create policy memberships_read on public.memberships for select to authenticated
  using (
    user_id = (select auth.uid())
    or private.staff(array['super_admin','council_admin','membership_reviewer']::public.app_role[])
    or (private.staff(array['soum_admin']::public.app_role[]) and private.in_soum_scope(soum_id))
  );
create policy memberships_update on public.memberships for update to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- Feedback: never readable by the public or by editors
-- ---------------------------------------------------------------------
create policy feedback_read on public.feedback for select to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[])
         or (private.staff(array['soum_admin']::public.app_role[]) and private.in_soum_scope(soum_id)));
create policy feedback_update on public.feedback for update to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[])
         or (private.staff(array['soum_admin']::public.app_role[]) and private.in_soum_scope(soum_id)))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[])
         or (private.staff(array['soum_admin']::public.app_role[]) and private.in_soum_scope(soum_id)));
create policy feedback_delete on public.feedback for delete to authenticated
  using (private.staff(array['super_admin']::public.app_role[]));

create policy feedback_attachments_read on public.feedback_attachments for select to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- Restricted safeguarding concerns: officers (MFA) or explicit grants only.
-- Super admins and editors have NO implicit access.
-- ---------------------------------------------------------------------
create policy concerns_read on public.restricted_concerns for select to authenticated
  using (private.can_access_concern(id));
create policy concerns_update on public.restricted_concerns for update to authenticated
  using (private.can_access_concern(id)) with check (private.can_access_concern(id));

create policy concern_grants_read on public.concern_access_grants for select to authenticated
  using (user_id = (select auth.uid()) or private.staff(array['safeguarding_officer']::public.app_role[]));
create policy concern_grants_insert on public.concern_access_grants for insert to authenticated
  with check (private.staff(array['safeguarding_officer']::public.app_role[]));
create policy concern_grants_delete on public.concern_access_grants for delete to authenticated
  using (private.staff(array['safeguarding_officer']::public.app_role[]));

create policy concern_notes_read on public.concern_notes for select to authenticated
  using (private.can_access_concern(concern_id));
create policy concern_notes_insert on public.concern_notes for insert to authenticated
  with check (private.can_access_concern(concern_id) and author_id = (select auth.uid()));

-- ---------------------------------------------------------------------
-- Announcements, partners, notifications, knowledge, settings, flags, audit
-- ---------------------------------------------------------------------
create policy announcements_public on public.announcements for select to anon, authenticated
  using (active and starts_at <= now() and (ends_at is null or ends_at > now()));
create policy announcements_staff on public.announcements for all to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]));

create policy partners_public on public.partners for select to anon, authenticated using (approved);
create policy partners_staff on public.partners for all to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]));

create policy notifications_own on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy notifications_mark_read on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy notifications_delete_own on public.notifications for delete to authenticated
  using (user_id = (select auth.uid()));

create policy knowledge_public on public.ai_public_knowledge for select to anon, authenticated
  using (status = 'published');
create policy knowledge_staff on public.ai_public_knowledge for all to authenticated
  using (private.staff(array['super_admin','council_admin','editor']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin','editor']::public.app_role[]));

create policy settings_public on public.site_settings for select to anon, authenticated
  using (is_public or private.staff(array['super_admin','council_admin']::public.app_role[]));
create policy settings_staff on public.site_settings for all to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]))
  with check (private.staff(array['super_admin','council_admin']::public.app_role[]));

create policy flags_public on public.feature_flags for select to anon, authenticated using (true);
create policy flags_update on public.feature_flags for update to authenticated
  using (not locked and private.staff(array['super_admin','council_admin']::public.app_role[]))
  with check (not locked and private.staff(array['super_admin','council_admin']::public.app_role[]));

create policy audit_read on public.audit_logs for select to authenticated
  using (private.staff(array['super_admin','council_admin']::public.app_role[]));

-- ---------------------------------------------------------------------
-- Server-gated RPCs. The server holds a shared secret (SUPABASE_RPC_SECRET)
-- stored only in private.app_config — never in migrations or the browser.
-- ---------------------------------------------------------------------
create or replace function private.check_secret(p_secret text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.app_config c where c.key = 'rpc_secret' and length(c.value) >= 32
                 and extensions.digest(c.value, 'sha256') = extensions.digest(coalesce(p_secret, ''), 'sha256'));
$$;
revoke all on function private.check_secret(text) from public, anon, authenticated;

create or replace function private.hit(p_bucket text, p_limit int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
  n int;
begin
  insert into private.rate_limits (bucket, window_start, hits) values (p_bucket, w, 1)
  on conflict (bucket, window_start) do update set hits = private.rate_limits.hits + 1
  returning hits into n;
  if random() < 0.01 then delete from private.rate_limits where window_start < now() - interval '1 day'; end if;
  return n <= p_limit;
end $$;
revoke all on function private.hit(text, int, int) from public, anon, authenticated;

create or replace function public.check_rate_limit(p_secret text, p_bucket text, p_limit int, p_window_seconds int)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not private.check_secret(p_secret) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_limit < 1 or p_window_seconds < 1 or length(p_bucket) > 200 then raise exception 'invalid'; end if;
  return private.hit(p_bucket, p_limit, p_window_seconds);
end $$;

create or replace function public.submit_feedback(
  p_secret text, p_bucket text, p_category text, p_message text,
  p_contact_method text default null, p_contact_value text default null, p_soum_slug text default null
) returns text
language plpgsql security definer set search_path = '' as $$
declare
  code text;
  soum uuid;
begin
  if not private.check_secret(p_secret) then raise exception 'forbidden' using errcode = '42501'; end if;
  if not coalesce((select enabled from public.feature_flags where key = 'feedback_form'), false) then
    raise exception 'feature_disabled';
  end if;
  if not private.hit('feedback:' || p_bucket, 5, 3600) or not private.hit('feedback:global', 300, 3600) then
    raise exception 'rate_limited';
  end if;
  if p_soum_slug is not null then select id into soum from public.soums where slug = p_soum_slug; end if;
  code := upper(substr(encode(extensions.gen_random_bytes(9), 'base64'), 1, 12));
  code := translate(code, '+/0O1I', 'XYZQ7K');
  insert into public.feedback (tracking_hash, category, message, contact_method, contact_value, soum_id, user_id)
  values (encode(extensions.digest(code, 'sha256'), 'hex'), p_category, p_message,
          nullif(p_contact_method, ''), nullif(p_contact_value, ''), soum, (select auth.uid()));
  return code;
end $$;

create or replace function public.feedback_status(p_code text)
returns table (status public.feedback_status, public_response text, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select f.status, f.public_response, f.created_at from public.feedback f
  where length(p_code) = 12 and f.tracking_hash = encode(extensions.digest(upper(p_code), 'sha256'), 'hex');
$$;

-- Safeguarding reporting is gated behind a LOCKED flag that can only be
-- enabled via a reviewed migration once an adult safeguarding team operates it.
create or replace function public.submit_concern(
  p_secret text, p_bucket text, p_type text, p_description text, p_reporter_role text, p_contact text default null
) returns text
language plpgsql security definer set search_path = '' as $$
declare code text;
begin
  if not private.check_secret(p_secret) then raise exception 'forbidden' using errcode = '42501'; end if;
  if not coalesce((select enabled from public.feature_flags where key = 'safeguarding_reporting'), false) then
    raise exception 'feature_disabled';
  end if;
  if not private.hit('concern:' || p_bucket, 3, 3600) then raise exception 'rate_limited'; end if;
  code := translate(upper(substr(encode(extensions.gen_random_bytes(9), 'base64'), 1, 12)), '+/0O1I', 'XYZQ7K');
  insert into public.restricted_concerns (reference_hash, concern_type, description, reporter_role, contact_value)
  values (encode(extensions.digest(code, 'sha256'), 'hex'), p_type, p_description, p_reporter_role, nullif(p_contact, ''));
  return code;
end $$;

-- ---------------------------------------------------------------------
-- Public search (SECURITY INVOKER: RLS limits results to live content)
-- ---------------------------------------------------------------------
create or replace function public.search_public(q text, max_results int default 20)
returns table (kind text, title text, summary text, url text, published timestamptz)
language sql stable security invoker set search_path = '' as $$
  with term as (select '%' || replace(replace(replace(left(trim(q), 80), '\', '\\'), '%', '\%'), '_', '\_') || '%' as t)
  select * from (
    select 'news'::text, n.title, n.excerpt, '/news/' || n.slug, n.publish_at
      from public.news_posts n, term where private.is_live(n.status, n.publish_at)
      and (n.title ilike term.t or n.excerpt ilike term.t or n.body_html ilike term.t)
    union all
    select 'event', e.title, e.summary, '/events/' || e.slug, e.starts_at
      from public.events e, term where private.is_live(e.status, e.publish_at)
      and (e.title ilike term.t or e.summary ilike term.t or e.body_html ilike term.t)
    union all
    select 'project', p.title, p.summary, '/projects#' || p.slug, p.publish_at
      from public.projects p, term where private.is_live(p.status, p.publish_at)
      and (p.title ilike term.t or p.summary ilike term.t)
    union all
    select 'opportunity', o.title, o.summary, '/opportunities#' || o.slug, o.publish_at
      from public.opportunities o, term where private.is_live(o.status, o.publish_at)
      and (o.title ilike term.t or o.summary ilike term.t)
    union all
    select 'resource', r.title, r.description, '/resources#r-' || r.id, r.publish_at
      from public.resources r, term where private.is_live(r.status, r.publish_at)
      and (r.title ilike term.t or r.description ilike term.t)
    union all
    select 'page', k.title, left(k.content, 220), k.source_url, k.updated_at
      from public.ai_public_knowledge k, term where k.status = 'published'
      and (k.title ilike term.t or k.content ilike term.t)
  ) s
  where length(trim(q)) >= 2
  order by 5 desc nulls last
  limit least(greatest(max_results, 1), 50);
$$;

-- RPC execute grants
revoke all on function public.register_for_event(uuid), public.cancel_event_registration(uuid),
  public.event_availability(uuid), public.check_rate_limit(text, text, int, int),
  public.submit_feedback(text, text, text, text, text, text, text), public.feedback_status(text),
  public.submit_concern(text, text, text, text, text, text), public.search_public(text, int) from public;
grant execute on function public.register_for_event(uuid), public.cancel_event_registration(uuid) to authenticated;
grant execute on function public.event_availability(uuid), public.feedback_status(text), public.search_public(text, int),
  public.check_rate_limit(text, text, int, int), public.submit_feedback(text, text, text, text, text, text, text),
  public.submit_concern(text, text, text, text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------------
-- Storage: public media and resources buckets; private uploads bucket
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('public-media', 'public-media', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif']),
  ('resources', 'resources', true, 26214400, array['application/pdf','image/jpeg','image/png']),
  ('private-uploads', 'private-uploads', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "public-media staff write" on storage.objects for insert to authenticated
  with check (bucket_id = 'public-media' and private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]));
create policy "public-media staff update" on storage.objects for update to authenticated
  using (bucket_id = 'public-media' and private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]))
  with check (bucket_id = 'public-media' and private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]));
create policy "public-media staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'public-media' and private.staff(array['super_admin','council_admin']::public.app_role[]));
create policy "public-media staff select" on storage.objects for select to authenticated
  using (bucket_id = 'public-media' and private.staff(array['super_admin','council_admin','editor','soum_admin']::public.app_role[]));

create policy "resources staff write" on storage.objects for insert to authenticated
  with check (bucket_id = 'resources' and private.staff(array['super_admin','council_admin','editor']::public.app_role[]));
create policy "resources staff update" on storage.objects for update to authenticated
  using (bucket_id = 'resources' and private.staff(array['super_admin','council_admin','editor']::public.app_role[]))
  with check (bucket_id = 'resources' and private.staff(array['super_admin','council_admin','editor']::public.app_role[]));
create policy "resources staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'resources' and private.staff(array['super_admin','council_admin']::public.app_role[]));
create policy "resources staff select" on storage.objects for select to authenticated
  using (bucket_id = 'resources' and private.staff(array['super_admin','council_admin','editor']::public.app_role[]));

-- private-uploads: read only by feedback handlers (short-lived signed URLs are
-- created with the reader's own session, so this policy is the gate). No insert
-- policy exists: attachments stay disabled until scanning/quarantine is in place.
create policy "private-uploads handlers read" on storage.objects for select to authenticated
  using (bucket_id = 'private-uploads' and private.staff(array['super_admin','council_admin']::public.app_role[]));
