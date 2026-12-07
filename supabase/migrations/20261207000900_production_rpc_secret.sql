-- Accept a separate production secret (key 'rpc_secret_prod') alongside the
-- development one, so the deployed app never shares a secret with local dev.
-- The value itself lives only in private.app_config and the host's env vars.
create or replace function private.check_secret(p_secret text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.app_config c
                 where c.key in ('rpc_secret', 'rpc_secret_prod') and length(c.value) >= 32
                   and extensions.digest(c.value, 'sha256') = extensions.digest(coalesce(p_secret, ''), 'sha256'));
$$;
revoke all on function private.check_secret(text) from public, anon, authenticated;

-- register_member compared the secret directly; route it through check_secret.
do $$
declare v_def text;
begin
  select pg_get_functiondef('public.register_member(text,text,text,text,public.age_band,text)'::regprocedure) into v_def;
  v_def := replace(v_def,
    'if p_secret is null or p_secret <> (select value from private.app_config where key = ''rpc_secret'') then',
    'if not private.check_secret(p_secret) then');
  execute v_def;
end $$;
