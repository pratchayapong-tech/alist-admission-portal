import { Router } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from '../config/supabase';

const router = Router();

/**
 * GET /api/me
 * Returns the authenticated user's profile, role, accountType, and linkedStudentId.
 */
router.get('/', (req, res) => {
  res.json({ user: req.user });
});

const updateMeSchema = z.object({
  displayName: z.string().min(1).max(120),
});

/**
 * PATCH /api/me
 * Allows the signed-in user (Admin) to update their display name.
 */
router.patch('/', async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      res.status(403).json({ error: 'Only administrators can update profile settings.' });
      return;
    }

    const parsed = updateMeSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid display name.', details: parsed.error.flatten() });
      return;
    }

    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .update({ display_name: parsed.data.displayName.trim() })
      .eq('id', req.user.id)
      .select('id, email, display_name, role, account_type, linked_student_id')
      .single();

    if (error || !data) {
      res.status(500).json({ error: error?.message || 'Could not update profile.' });
      return;
    }

    res.json({
      user: {
        id: String(data.id),
        email: String(data.email),
        displayName: String(data.display_name),
        role: data.role,
        accountType: data.account_type,
        linkedStudentId: data.linked_student_id ? String(data.linked_student_id) : null,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
