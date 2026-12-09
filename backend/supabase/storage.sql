-- ============================================================================
-- A-list Admission Consultation Portal — Private Storage Bucket Setup
-- Run this script THIRD in Supabase Dashboard -> SQL Editor
--
-- Bucket: 'student-files' (private, 10 MB per-file limit)
-- All uploads and downloads use short-lived signed URLs issued by the backend
-- after verifying the caller is Admin or linked to that student's ID.
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'student-files',
  'student-files',
  false,
  10485760, -- 10 MB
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
