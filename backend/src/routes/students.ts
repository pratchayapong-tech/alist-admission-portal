import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { requireAdmin } from '../middleware/requireAdmin';
import { purgeExpiredBinStudents, removeStudentStorageFolder } from '../utils/binCleanup';
import { dbRowToStudent, studentPatchToDb } from '../utils/mappers';
import { filterEditorPatch, sanitizeStudentForMember } from '../utils/permissions';

const router = Router();

/**
 * GET /api/students
 * - Admin: returns all non-deleted students (and purges expired >30d bin entries).
 * - Student/Parent: returns ONLY their own linked non-deleted student, with private Admin fields stripped.
 */
router.get('/', async (req, res) => {
  try {
    const user = req.user!;

    if (user.role === 'admin') {
      await purgeExpiredBinStudents();
      const { data, error } = await supabaseAdmin
        .from('students')
        .select('*')
        .is('deleted_at', null)
        .order('created_at', { ascending: false });

      if (error) {
        res.status(500).json({ error: error.message });
        return;
      }

      res.json({ students: (data || []).map(dbRowToStudent) });
      return;
    }

    if (!user.linkedStudentId) {
      res.json({ students: [] });
      return;
    }

    const { data, error } = await supabaseAdmin
      .from('students')
      .select('*')
      .eq('id', user.linkedStudentId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({
      students: data ? [sanitizeStudentForMember(dbRowToStudent(data))] : [],
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * GET /api/students/bin (Admin-only)
 * Lists soft-deleted student profiles within the 30-day retention window.
 */
router.get('/bin', requireAdmin, async (_req, res) => {
  try {
    await purgeExpiredBinStudents();
    const { data, error } = await supabaseAdmin
      .from('students')
      .select('*')
      .not('deleted_at', 'is', null)
      .order('deleted_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ students: (data || []).map(dbRowToStudent) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * DELETE /api/students/bin/empty (Admin-only)
 * Permanently deletes every student currently in the Deleted Bin and removes their Storage files.
 */
router.delete('/bin/empty', requireAdmin, async (_req, res) => {
  try {
    const { data: binRows, error: fetchErr } = await supabaseAdmin
      .from('students')
      .select('id')
      .not('deleted_at', 'is', null);

    if (fetchErr) {
      res.status(500).json({ error: fetchErr.message });
      return;
    }

    for (const row of binRows || []) {
      await removeStudentStorageFolder(String(row.id));
    }

    const { error } = await supabaseAdmin.from('students').delete().not('deleted_at', 'is', null);
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ ok: true, deletedCount: (binRows || []).length });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * GET /api/students/:id
 * Admin can view any student; Student/Parent can ONLY view their linked student (sanitised).
 */
router.get('/:id', async (req, res) => {
  try {
    const user = req.user!;
    const studentId = String(req.params.id);

    if (user.role !== 'admin' && user.linkedStudentId !== studentId) {
      res.status(403).json({ error: 'You do not have access to this student profile.' });
      return;
    }

    const { data, error } = await supabaseAdmin
      .from('students')
      .select('*')
      .eq('id', studentId)
      .is('deleted_at', null)
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    if (!data) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }

    const mapped = dbRowToStudent(data);
    res.json({
      student: user.role === 'admin' ? mapped : sanitizeStudentForMember(mapped),
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * POST /api/students (Admin-only)
 * Creates a new student record.
 */
router.post('/', requireAdmin, async (req, res) => {
  try {
    const body = (req.body || {}) as Record<string, unknown>;
    const firstName = String(body.firstName || '').trim();
    const familyName = String(body.familyName || '').trim();

    if (!firstName || !familyName) {
      res.status(400).json({ error: 'firstName and familyName are required.' });
      return;
    }

    const generatedId =
      String(body.id || '').trim() ||
      String(Math.floor(6000000000 + Math.random() * 900000000));

    const dbPayload = studentPatchToDb({
      ...body,
      id: generatedId,
      firstName,
      familyName,
      nickname: String(body.nickname || '').trim() || firstName,
      deletedAt: null,
    });

    const { data, error } = await supabaseAdmin
      .from('students')
      .insert(dbPayload)
      .select('*')
      .single();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.status(201).json({ student: dbRowToStudent(data) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * PATCH /api/students/:id
 * - Admin: can update any student field.
 * - Student/Parent 'editor': can update ONLY whitelisted fields (grades, exams, activities, Plan A/B/C)
 *   on their own linked student profile.
 * - Student/Parent 'viewer': blocked with 403.
 */
router.patch('/:id', async (req, res) => {
  try {
    const user = req.user!;
    const studentId = String(req.params.id);
    const body = (req.body || {}) as Record<string, unknown>;

    if (user.role === 'viewer') {
      res.status(403).json({ error: 'Viewer accounts have read-only access.' });
      return;
    }

    if (user.role === 'editor' && user.linkedStudentId !== studentId) {
      res.status(403).json({ error: 'You can only edit your own linked student profile.' });
      return;
    }

    let updateObj: Record<string, unknown> = body;
    if (user.role === 'editor') {
      const { allowedPatch, rejectedKeys } = filterEditorPatch(body);
      if (Object.keys(allowedPatch).length === 0) {
        res.status(403).json({
          error: `You do not have permission to edit these fields: ${rejectedKeys.join(', ')}`,
        });
        return;
      }
      updateObj = allowedPatch;
    }

    // Never allow changing primary key via PATCH
    delete updateObj.id;

    const dbPatch = studentPatchToDb(updateObj);
    if (Object.keys(dbPatch).length === 0) {
      res.status(400).json({ error: 'No valid updatable fields provided.' });
      return;
    }

    const { data, error } = await supabaseAdmin
      .from('students')
      .update(dbPatch)
      .eq('id', studentId)
      .is('deleted_at', null)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    if (!data) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }

    const mapped = dbRowToStudent(data);
    res.json({
      student: user.role === 'admin' ? mapped : sanitizeStudentForMember(mapped),
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * DELETE /api/students/:id (Admin-only)
 * Soft-deletes a student profile into the 30-Day Deleted Bin.
 */
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const studentId = String(req.params.id);
    const { data, error } = await supabaseAdmin
      .from('students')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', studentId)
      .is('deleted_at', null)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    if (!data) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }

    res.json({ student: dbRowToStudent(data) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * POST /api/students/:id/restore (Admin-only)
 * Restores a student profile from the 30-Day Bin.
 */
router.post('/:id/restore', requireAdmin, async (req, res) => {
  try {
    const studentId = String(req.params.id);
    const { data, error } = await supabaseAdmin
      .from('students')
      .update({ deleted_at: null })
      .eq('id', studentId)
      .not('deleted_at', 'is', null)
      .select('*')
      .maybeSingle();

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    if (!data) {
      res.status(404).json({ error: 'Deleted student not found in Bin.' });
      return;
    }

    res.json({ student: dbRowToStudent(data) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * DELETE /api/students/:id/permanent (Admin-only)
 * Permanently deletes a student from the database and removes all their Storage files.
 */
router.delete('/:id/permanent', requireAdmin, async (req, res) => {
  try {
    const studentId = String(req.params.id);
    await removeStudentStorageFolder(studentId);

    const { error } = await supabaseAdmin.from('students').delete().eq('id', studentId);
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ ok: true, id: studentId });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
