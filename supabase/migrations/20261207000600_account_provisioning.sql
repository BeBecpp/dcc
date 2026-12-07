-- =====================================================================
-- Account provisioning without email confirmation.
-- Phone-login members have synthetic addresses that cannot receive mail,
-- so accounts are created here, behind the server-held RPC secret
-- (self-registration) or a super admin with MFA (admin provisioning).
-- =====================================================================

create or replace function private.create_account(
  p_email text, p_password text, p_display_name text, p_age_band public.age_band, p_soum_slug text,
  p_source text, p_must_change boolean
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_id uuid := gen_random_uuid();
  v_email text := lower(trim(p_email));
  v_soum uuid;
begin
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'invalid_login'; end if;
  if length(p_password) < 8 then raise exception 'weak_password'; end if;
  if exists (select 1 from auth.users where email = v_email) then raise exception 'login_taken'; end if;
  select id into v_soum from public.soums where slug = p_soum_slug;

  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current, reauthentication_token)
  values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
    extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
    jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email'),
      'login', case when v_email like '%@members.darkhanchildrenscouncil.site' then 'phone' else 'email' end, 'source', p_source),
    '{}'::jsonb, now(), now(), '', '', '', '', '', '');

  insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at, last_sign_in_at)
  values (gen_random_uuid(), v_id, v_id::text, 'email',
    jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), now(), now(), null);

  -- handle_new_user trigger has created the profile + member role.
  update public.profiles set display_name = left(trim(p_display_name), 80), age_band = p_age_band, soum_id = v_soum where id = v_id;
  if p_must_change then
    insert into private.password_change_required (user_id) values (v_id) on conflict do nothing;
  end if;
  return v_id;
end $$;
revoke all on function private.create_account(text, text, text, public.age_band, text, text, boolean) from public, anon, authenticated;

-- Self-registration, called only by the web server (secret-gated).
create or replace function public.register_member(
  p_secret text, p_email text, p_password text, p_display_name text, p_age_band public.age_band, p_soum_slug text
) returns uuid language plpgsql security definer set search_path = '' as $$
begin
  if p_secret is null or p_secret <> (select value from private.app_config where key = 'rpc_secret') then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if length(coalesce(trim(p_display_name), '')) < 2 then raise exception 'invalid_name'; end if;
  return private.create_account(p_email, p_password, p_display_name, p_age_band, p_soum_slug, 'self_registration', false);
end $$;
revoke all on function public.register_member(text, text, text, text, public.age_band, text) from public, authenticated;
grant execute on function public.register_member(text, text, text, text, public.age_band, text) to anon;

-- Super admin creates an account with a temporary password (must be changed at first login).
create or replace function public.admin_create_account(
  p_email text, p_temp_password text, p_display_name text, p_age_band public.age_band, p_soum_slug text
) returns uuid language plpgsql security definer set search_path = '' as $$
begin
  if not private.staff(array['super_admin']::public.app_role[]) then raise exception 'forbidden' using errcode = '42501'; end if;
  return private.create_account(p_email, p_temp_password, p_display_name, p_age_band, p_soum_slug, 'admin', true);
end $$;

-- Super admin resets a password to a temporary one and signs the user out everywhere.
create or replace function public.admin_reset_password(p_user uuid, p_temp_password text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.staff(array['super_admin']::public.app_role[]) then raise exception 'forbidden' using errcode = '42501'; end if;
  if p_user = (select auth.uid()) then raise exception 'use_account_page'; end if;
  if length(p_temp_password) < 8 then raise exception 'weak_password'; end if;
  update auth.users set encrypted_password = extensions.crypt(p_temp_password, extensions.gen_salt('bf')), updated_at = now() where id = p_user;
  if not found then raise exception 'not_found'; end if;
  delete from auth.sessions where user_id = p_user;
  delete from auth.mfa_factors where user_id = p_user and status = 'unverified';
  insert into private.password_change_required (user_id) values (p_user) on conflict do nothing;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    values ((select auth.uid()), 'password_reset', 'user', p_user::text, '{}'::jsonb);
end $$;

revoke all on function public.admin_create_account(text, text, text, public.age_band, text), public.admin_reset_password(uuid, text) from public, anon;
grant execute on function public.admin_create_account(text, text, text, public.age_band, text), public.admin_reset_password(uuid, text) to authenticated;
