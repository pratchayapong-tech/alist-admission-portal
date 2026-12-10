-- ============================================================================
-- Grant required Data API privileges for the backend Express API (service_role)
-- and authenticated self-profile reads (protected by RLS).
-- Direct anon/authenticated access to students & announcements stays blocked.
-- ============================================================================

grant usage on schema public to service_role, authenticated;

grant select, insert, update, delete on table public.students to service_role;
grant select, insert, update, delete on table public.user_profiles to service_role;
grant select, insert, update, delete on table public.announcements to service_role;

grant select on table public.user_profiles to authenticated;
