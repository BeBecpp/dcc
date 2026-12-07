-- Supabase grants EXECUTE on new public functions to anon/authenticated by
-- default privileges (not via PUBLIC), so revoke explicitly where needed.
revoke execute on function public.register_for_event(uuid), public.cancel_event_registration(uuid) from anon;

-- Intentionally callable by anon (documented in docs/security.md):
--   event_availability  — aggregate counts only, live events only
--   feedback_status     — requires a 12-char random tracking code
--   search_public       — SECURITY INVOKER, RLS-limited
--   check_rate_limit / submit_feedback / submit_concern — reject callers
--     without the server-held shared secret (private.app_config)

-- Do not let future default privileges expose private-schema objects.
alter default privileges in schema private revoke all on tables from anon, authenticated;
alter default privileges in schema private revoke execute on functions from public;
