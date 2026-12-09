import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { supabaseAdmin } from '../config/supabase';

const router = Router();

function sanitiseFileName(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .slice(0, 120);
}

const uploadUrlSchema = z.object({
  studentId: z.string().min(1),
  category: z.enum(['exams', 'activities', 'programme-a']),
  fileName: z.string().min(1).max(200),
});

/**
 * POST /api/storage/upload-url
 * Issues a short-lived Supabase signed upload URL for the private `student-files` bucket.
 * - Admin: allowed for any student & category.
 * - Student/Parent 'editor': allowed ONLY for their own linkedStudentId and categories 'exams' | 'activities'.
 * - Student/Parent 'viewer': blocked (403).
 */
router.post('/upload-url', async (req, res) => {
  try {
    const user = req.user!;
    const parsed = uploadUrlSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid upload request.', details: parsed.error.flatten() });
      return;
    }

    const { studentId, category, fileName } = parsed.data;

    if (studentId.includes('/') || studentId.includes('..')) {
      res.status(400).json({ error: 'Invalid studentId.' });
      return;
    }

    if (user.role === 'viewer') {
      res.status(403).json({ error: 'Viewer accounts cannot upload files.' });
      return;
    }

    if (user.role === 'editor') {
      if (user.linkedStudentId !== studentId) {
        res.status(403).json({ error: 'You can only upload files to your own profile.' });
        return;
      }
      if (category === 'programme-a') {
        res.status(403).json({ error: 'Only Admin can upload Programme A research images.' });
        return;
      }
    }

    const safeName = sanitiseFileName(fileName);
    const objectPath = `${studentId}/${category}/${Date.now()}-${safeName}`;

    const { data, error } = await supabaseAdmin.storage
      .from(env.storageBucket)
      .createSignedUploadUrl(objectPath);

    if (error || !data) {
      res.status(500).json({ error: error?.message || 'Failed to create signed upload URL.' });
      return;
    }

    res.json({
      path: data.path,
      token: data.token,
      signedUrl: data.signedUrl,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

const signedUrlSchema = z.object({
  path: z.string().min(3),
});

/**
 * POST /api/storage/signed-url
 * Returns a 1-hour signed download/preview URL after checking the caller
 * is Admin or linked to the student prefix of `path`.
 */
router.post('/signed-url', async (req, res) => {
  try {
    const user = req.user!;
    const parsed = signedUrlSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }

    const objectPath = parsed.data.path.replace(/^\/+/, '');
    if (objectPath.includes('..')) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }

    const pathStudentId = objectPath.split('/')[0];
    if (user.role !== 'admin' && user.linkedStudentId !== pathStudentId) {
      res.status(403).json({ error: 'You do not have permission to view this file.' });
      return;
    }

    const { data, error } = await supabaseAdmin.storage
      .from(env.storageBucket)
      .createSignedUrl(objectPath, 3600);

    if (error || !data) {
      res.status(404).json({ error: error?.message || 'File not found.' });
      return;
    }

    res.json({ signedUrl: data.signedUrl });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * DELETE /api/storage/file
 * Removes a file from Supabase Storage after checking permissions.
 */
router.delete('/file', async (req, res) => {
  try {
    const user = req.user!;
    const parsed = signedUrlSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }

    const objectPath = parsed.data.path.replace(/^\/+/, '');
    if (objectPath.includes('..')) {
      res.status(400).json({ error: 'Invalid file path.' });
      return;
    }

    const [pathStudentId, category] = objectPath.split('/');
    if (user.role === 'viewer') {
      res.status(403).json({ error: 'Viewer accounts cannot delete files.' });
      return;
    }
    if (user.role === 'editor') {
      if (user.linkedStudentId !== pathStudentId || category === 'programme-a') {
        res.status(403).json({ error: 'You do not have permission to delete this file.' });
        return;
      }
    }

    const { error } = await supabaseAdmin.storage
      .from(env.storageBucket)
      .remove([objectPath]);

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
