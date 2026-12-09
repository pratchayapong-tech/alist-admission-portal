-- ============================================================================
-- A-list Admission Consultation Portal — Row-Level Security (RLS)
-- Run this script SECOND in Supabase Dashboard -> SQL Editor
--
-- Defense-in-depth design:
-- All application data reads/writes go through the Express backend (which uses
-- the service_role key after verifying the user's Supabase JWT and enforcing
-- strict role, field-level, and anonymisation rules).
-- Enabling RLS with restrictive direct policies ensures no browser client using
-- the public anon key can read or modify students/announcements directly.
-- ============================================================================

alter table public.students enable row level security;
alter table public.user_profiles enable row level security;
alter table public.announcements enable row level security;

-- Drop existing policies if re-running
drop policy if exists "Users can view their own profile" on public.user_profiles;
drop policy if exists "Block direct student reads" on public.students;
drop policy if exists "Block direct announcement reads" on public.announcements;

-- Allow authenticated users to read ONLY their own row in user_profiles
create policy "Users can view their own profile"
  on public.user_profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Explicitly no direct browser policies on public.students and public.announcements.
-- Because RLS is enabled, direct anon/authenticated queries via PostgREST are denied,
-- while the backend Express API (service_role) handles all scoped/sanitised access.
