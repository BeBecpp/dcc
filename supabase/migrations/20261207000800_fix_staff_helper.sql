-- private.staff() is SECURITY INVOKER and read private.password_change_required,
-- which authenticated users cannot select. Any RLS policy that evaluated it
-- therefore failed with "permission denied" for ordinary members (e.g. reading
-- their own profile). Move the lookup into a SECURITY DEFINER helper.
create or replace function private.password_change_pending()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.password_change_required p where p.user_id = (select auth.uid()));
$$;
revoke all on function private.password_change_pending() from public;
grant execute on function private.password_change_pending() to authenticated, anon;

create or replace function private.staff(rs public.app_role[])
returns boolean language sql stable set search_path = '' as $$
  select private.is_aal2() and private.has_any_role(rs) and not private.password_change_pending();
$$;
