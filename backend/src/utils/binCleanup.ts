import { supabaseAdmin } from '../config/supabase';
import { env } from '../config/env';

export const BIN_RETENTION_DAYS = 30;

/**
 * Permanently deletes any student records that have been in the Deleted Bin
 * for more than 30 days, along with their files in Supabase Storage.
 * Safe to invoke on bin/student reads with zero paid cron jobs required.
 */
export async function purgeExpiredBinStudents(): Promise<void> {
  const cutoffIso = new Date(
    Date.now() - BIN_RETENTION_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data: expiredRows, error } = await supabaseAdmin
    .from('students')
    .select('id')
    .not('deleted_at', 'is', null)
    .lt('deleted_at', cutoffIso);

  if (error || !expiredRows || expiredRows.length === 0) {
    return;
  }

  for (const row of expiredRows) {
    await removeStudentStorageFolder(String(row.id));
  }

  const ids = expiredRows.map((r) => String(r.id));
  await supabaseAdmin.from('students').delete().in('id', ids);
}

/**
 * Removes all uploaded files stored under `<studentId>/...` in the private Storage bucket.
 */
export async function removeStudentStorageFolder(studentId: string): Promise<void> {
  const folders = ['exams', 'activities', 'programme-a'];
  const pathsToRemove: string[] = [];

  for (const sub of folders) {
    const prefix = `${studentId}/${sub}`;
    const { data: files } = await supabaseAdmin.storage
      .from(env.storageBucket)
      .list(prefix, { limit: 100 });

    if (files && files.length > 0) {
      for (const f of files) {
        if (f.name) {
          pathsToRemove.push(`${prefix}/${f.name}`);
        }
      }
    }
  }

  if (pathsToRemove.length > 0) {
    await supabaseAdmin.storage.from(env.storageBucket).remove(pathsToRemove);
  }
}
