-- ============================================================================
-- A-list Admission Consultation Portal — Initial Schema, RLS & Storage Bucket
-- Idempotent baseline migration matching backend/supabase/{schema,rls,storage}.sql
-- Future schema changes should be added as new timestamped files in supabase/migrations/
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Students table
create table if not exists public.students (
  id text primary key,
  first_name text not null,
  family_name text not null,
  nickname text not null default '',
  school text not null default '',
  cycle text not null default 'TCAS 70',
  programmes_enrolled text[] not null default array[]::text[],
  status text not null default 'on_plan' check (status in ('on_plan', 'concern', 'urgent')),
  exited boolean not null default false,
  deleted_at timestamptz null,
  avatar text not null default '🐶',
  next_appt_date text not null default '',
  next_appt_time text not null default '',

  -- Plan A (Portfolios 1-5)
  portfolio_1 text not null default '',
  portfolio_2 text not null default '',
  portfolio_3 text not null default '',
  portfolio_4 text not null default '',
  portfolio_5 text not null default '',

  -- Plan B (Portfolios 6-10)
  portfolio_6 text not null default '',
  portfolio_7 text not null default '',
  portfolio_8 text not null default '',
  portfolio_9 text not null default '',
  portfolio_10 text not null default '',

  -- Plan C
  plan_c text not null default '',

  admission_stage text not null default 'none'
    check (admission_stage in ('none', 'applied', 'interviewed', 'accepted', 'confirmed')),
  admission_outcomes jsonb not null default '{
    "submittedPortfolios": [],
    "interviewOffers": [],
    "offersGiven": [],
    "finalSelection": "",
    "isAllDone": false
  }'::jsonb,

  -- Admin-only private advisor notes
  notes text not null default '',

  -- Progress & N/A flags
  progress_status jsonb not null default '{
    "academics": "",
    "IELTS": "",
    "TBAT": "",
    "CU-AAT": "",
    "AKAT": "",
    "UCAT": ""
  }'::jsonb,
  activities_na boolean not null default false,
  activity_domain_na jsonb not null default '{}'::jsonb,
  portfolio_na boolean not null default false,

  -- Programme details & records (structured JSONB)
  programme_a_details jsonb not null default '{"projects": []}'::jsonb,
  programme_b_consults jsonb not null default '[]'::jsonb,
  programme_c_details jsonb not null default '{
    "meetingDate": "",
    "nextMeetingDate": "",
    "meetingActivities": "",
    "strengths": "",
    "areasOfImprovement": "",
    "sessionHistory": []
  }'::jsonb,
  academic_records jsonb not null default '[]'::jsonb,
  exam_results jsonb not null default '[]'::jsonb,
  activities jsonb not null default '[]'::jsonb,
  consults jsonb not null default '[]'::jsonb,

  -- Monthly parent summary
  monthly_summary text not null default '',
  monthly_sent boolean not null default false,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_students_cycle on public.students (cycle);
create index if not exists idx_students_deleted_at on public.students (deleted_at);
create index if not exists idx_students_status on public.students (status);

-- 2. User Profiles (1-to-1 with Supabase Auth users)
create table if not exists public.user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  display_name text not null default 'User',
  role text not null check (role in ('admin', 'viewer', 'editor')),
  account_type text not null check (account_type in ('admin', 'student', 'parent')),
  linked_student_id text null references public.students(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_profiles_linked_student on public.user_profiles (linked_student_id);
create index if not exists idx_user_profiles_role on public.user_profiles (role);

-- 3. Announcements
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  author text not null default 'Lead Advisor',
  is_new boolean not null default true,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

-- 4. Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_students_updated_at on public.students;
create trigger trg_students_updated_at
  before update on public.students
  for each row execute function public.set_updated_at();

drop trigger if exists trg_user_profiles_updated_at on public.user_profiles;
create trigger trg_user_profiles_updated_at
  before update on public.user_profiles
  for each row execute function public.set_updated_at();

-- 5. Row-Level Security (RLS)
alter table public.students enable row level security;
alter table public.user_profiles enable row level security;
alter table public.announcements enable row level security;

drop policy if exists "Users can view their own profile" on public.user_profiles;
drop policy if exists "Block direct student reads" on public.students;
drop policy if exists "Block direct announcement reads" on public.announcements;

create policy "Users can view their own profile"
  on public.user_profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

-- 6. Private Storage Bucket ('student-files', 10 MB limit)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-files',
  'student-files',
  false,
  10485760,
  array[
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp'
  ]
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
