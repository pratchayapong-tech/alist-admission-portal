import { Router } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from '../config/supabase';
import { requireAdmin } from '../middleware/requireAdmin';

const router = Router();

// Every endpoint in /api/users is strictly Admin-only
router.use(requireAdmin);

/**
 * GET /api/users
 * Lists all Student & Parent portal accounts.
 */
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('user_profiles')
      .select('id, email, display_name, role, account_type, linked_student_id, created_at')
      .neq('role', 'admin')
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({
      users: (data || []).map((u) => ({
        id: String(u.id),
        email: String(u.email),
        name: String(u.display_name || ''),
        role: u.role,
        accountType: u.account_type,
        linkedStudentId: u.linked_student_id ? String(u.linked_student_id) : '',
        createdAt: u.created_at,
      })),
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

const createUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1).max(120).optional(),
  role: z.enum(['viewer', 'editor']),
  accountType: z.enum(['student', 'parent']),
  linkedStudentId: z.string().min(1),
});

/**
 * POST /api/users
 * Admin provisions a real Supabase Auth account (email pre-confirmed)
 * and links it to a student profile with viewer or editor permissions.
 */
router.post('/', async (req, res) => {
  try {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid user payload.',
        details: parsed.error.flatten(),
      });
      return;
    }

    const { email, password, name, role, accountType, linkedStudentId } = parsed.data;
    const cleanEmail = email.trim().toLowerCase();

    // Verify linked student exists
    const { data: studentRow, error: studentErr } = await supabaseAdmin
      .from('students')
      .select('id, nickname, first_name')
      .eq('id', linkedStudentId)
      .is('deleted_at', null)
      .maybeSingle();

    if (studentErr || !studentRow) {
      res.status(404).json({ error: 'Linked student profile not found.' });
      return;
    }

    const displayName =
      name?.trim() ||
      (accountType === 'parent'
        ? `Parent of ${studentRow.nickname || studentRow.first_name}`
        : String(studentRow.nickname || studentRow.first_name));

    const { data: createdAuth, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: cleanEmail,
      password,
      email_confirm: true,
      user_metadata: {
        display_name: displayName,
        role,
        account_type: accountType,
      },
    });

    if (authError || !createdAuth.user) {
      res.status(400).json({ error: authError?.message || 'Could not create Supabase Auth user.' });
      return;
    }

    const { data: profileRow, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .insert({
        id: createdAuth.user.id,
        email: cleanEmail,
        display_name: displayName,
        role,
        account_type: accountType,
        linked_student_id: linkedStudentId,
      })
      .select('id, email, display_name, role, account_type, linked_student_id, created_at')
      .single();

    if (profileError || !profileRow) {
      // Roll back Auth user if profile insert fails
      await supabaseAdmin.auth.admin.deleteUser(createdAuth.user.id);
      res.status(500).json({ error: profileError?.message || 'Failed to save user profile.' });
      return;
    }

    res.status(201).json({
      user: {
        id: String(profileRow.id),
        email: String(profileRow.email),
        name: String(profileRow.display_name),
        role: profileRow.role,
        accountType: profileRow.account_type,
        linkedStudentId: String(profileRow.linked_student_id || ''),
        createdAt: profileRow.created_at,
      },
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

const updateUserSchema = z.object({
  role: z.enum(['viewer', 'editor']).optional(),
  name: z.string().min(1).max(120).optional(),
  linkedStudentId: z.string().min(1).optional(),
  newPassword: z.string().min(6).optional(),
});

/**
 * PATCH /api/users/:id
 * Admin updates role (viewer <-> editor), display name, linked student, or resets password.
 */
router.patch('/:id', async (req, res) => {
  try {
    const userId = String(req.params.id);
    if (userId === req.user?.id) {
      res.status(400).json({ error: 'Cannot modify your own Admin account here.' });
      return;
    }

    const parsed = updateUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid update payload.', details: parsed.error.flatten() });
      return;
    }

    const { role, name, linkedStudentId, newPassword } = parsed.data;

    if (newPassword) {
      const { error: pwdErr } = await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: newPassword,
      });
      if (pwdErr) {
        res.status(400).json({ error: pwdErr.message });
        return;
      }
    }

    const profilePatch: Record<string, unknown> = {};
    if (role) profilePatch.role = role;
    if (name) profilePatch.display_name = name.trim();
    if (linkedStudentId) profilePatch.linked_student_id = linkedStudentId;

    if (Object.keys(profilePatch).length > 0) {
      const { data, error } = await supabaseAdmin
        .from('user_profiles')
        .update(profilePatch)
        .eq('id', userId)
        .neq('role', 'admin')
        .select('id, email, display_name, role, account_type, linked_student_id, created_at')
        .maybeSingle();

      if (error || !data) {
        res.status(error ? 500 : 404).json({ error: error?.message || 'Portal user not found.' });
        return;
      }

      res.json({
        user: {
          id: String(data.id),
          email: String(data.email),
          name: String(data.display_name),
          role: data.role,
          accountType: data.account_type,
          linkedStudentId: String(data.linked_student_id || ''),
          createdAt: data.created_at,
        },
      });
      return;
    }

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * DELETE /api/users/:id
 * Admin permanently removes a Student or Parent account from Supabase Auth + user_profiles.
 */
router.delete('/:id', async (req, res) => {
  try {
    const userId = String(req.params.id);
    if (userId === req.user?.id) {
      res.status(400).json({ error: 'Cannot delete the active Admin account.' });
      return;
    }

    const { data: target } = await supabaseAdmin
      .from('user_profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (!target || target.role === 'admin') {
      res.status(404).json({ error: 'Student or Parent user not found.' });
      return;
    }

    const { error: delAuthErr } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (delAuthErr) {
      res.status(500).json({ error: delAuthErr.message });
      return;
    }

    res.json({ ok: true, id: userId });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
