-- =====================================================================
-- Admin user management + forced password change for bootstrap accounts
-- =====================================================================

-- Accounts listed here must change their password before any other action.
create table private.password_change_required (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
revoke all on private.password_change_required from public, anon, authenticated;

create or replace function public.password_change_required()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.password_change_required p where p.user_id = (select auth.uid()));
$$;

-- Called by the server right after a successful password update.
create or replace function public.complete_password_change()
returns void language sql security definer set search_path = '' as $$
  delete from private.password_change_required where user_id = (select auth.uid());
$$;

-- Staff authorization also requires that no password change is pending.
create or replace function private.staff(rs public.app_role[])
returns boolean language sql stable set search_path = '' as $$
  select private.is_aal2() and private.has_any_role(rs)
    and not exists (select 1 from private.password_change_required p where p.user_id = (select auth.uid()));
$$;

-- List registered users with their roles (super admins with MFA only).
create or replace function public.admin_list_users(p_search text default null, p_limit int default 50, p_offset int default 0)
returns table (id uuid, email text, display_name text, roles public.app_role[], soum_slugs text[], created_at timestamptz, last_sign_in_at timestamptz)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.staff(array['super_admin']::public.app_role[]) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  return query
    select u.id, u.email::text, p.display_name,
      coalesce((select array_agg(r.role order by r.role) from public.user_roles r where r.user_id = u.id), '{}'),
      coalesce((select array_agg(s.slug order by s.slug) from public.user_soum_scopes us join public.soums s on s.id = us.soum_id where us.user_id = u.id), '{}'),
      u.created_at, u.last_sign_in_at
    from auth.users u
    left join public.profiles p on p.id = u.id
    where p_search is null or length(trim(p_search)) = 0
      or u.email ilike '%' || trim(p_search) || '%' or p.display_name ilike '%' || trim(p_search) || '%'
    order by u.created_at desc
    limit least(greatest(p_limit, 1), 200) offset greatest(p_offset, 0);
end $$;

-- Grant or revoke a role. Super admins cannot remove their own super_admin role.
create or replace function public.admin_set_role(p_user uuid, p_role public.app_role, p_grant boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.staff(array['super_admin']::public.app_role[]) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_role = 'member' and not p_grant then raise exception 'member_role_is_permanent'; end if;
  if p_user = (select auth.uid()) and p_role = 'super_admin' and not p_grant then
    raise exception 'cannot_remove_own_super_admin';
  end if;
  if p_grant then
    insert into public.user_roles (user_id, role, granted_by) values (p_user, p_role, (select auth.uid()))
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles where user_id = p_user and role = p_role;
  end if;
end $$;

create or replace function public.admin_set_soum_scope(p_user uuid, p_soum uuid, p_grant boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.staff(array['super_admin']::public.app_role[]) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_grant then
    insert into public.user_soum_scopes (user_id, soum_id, granted_by) values (p_user, p_soum, (select auth.uid()))
    on conflict (user_id, soum_id) do nothing;
  else
    delete from public.user_soum_scopes where user_id = p_user and soum_id = p_soum;
  end if;
end $$;

revoke all on function public.password_change_required(), public.complete_password_change(),
  public.admin_list_users(text, int, int), public.admin_set_role(uuid, public.app_role, boolean),
  public.admin_set_soum_scope(uuid, uuid, boolean) from public, anon;
grant execute on function public.password_change_required(), public.complete_password_change(),
  public.admin_list_users(text, int, int), public.admin_set_role(uuid, public.app_role, boolean),
  public.admin_set_soum_scope(uuid, uuid, boolean) to authenticated;
