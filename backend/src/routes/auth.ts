import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { supabaseAdmin } from '../config/supabase';
import { studentPatchToDb } from '../utils/mappers';

const router = Router();

const TCAS_CYCLES = Array.from({ length: 12 }, (_, idx) => `TCAS ${69 + idx}`);

const registerStudentSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters long.'),
  firstName: z.string().min(1, 'First name is required.').max(100),
  familyName: z.string().min(1, 'Family name is required.').max(100),
  nickname: z.string().max(80).optional(),
  school: z.string().min(1, 'School is required.').max(160),
  cycle: z.string().refine((val) => TCAS_CYCLES.includes(val), {
    message: 'Please select a valid TCAS cycle (TCAS 69–80).',
  }),
  avatar: z.string().max(16).optional(),
});

/**
 * POST /api/auth/register
 * Public self-registration endpoint for Students.
 * - Hardcodes role='editor' and account_type='student' (Admin is strictly PGak only).
 * - Creates a pre-confirmed Supabase Auth account (avoids Supabase Free 2 emails/hr SMTP limit).
 * - Creates the student's profile row and links user_profiles.linked_student_id automatically.
 */
router.post('/register', async (req, res) => {
  let createdAuthUserId: string | null = null;
  let createdStudentId: string | null = null;

  try {
    const parsed = registerStudentSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Invalid registration details.';
      res.status(400).json({ error: firstIssue, details: parsed.error.flatten() });
      return;
    }

    const { email, password, firstName, familyName, nickname, school, cycle, avatar } = parsed.data;
    const cleanEmail = email.trim().toLowerCase();

    // Prevent registering the sole Admin's email as a student account
    if (cleanEmail === env.adminEmail) {
      res.status(403).json({
        error: 'This email is reserved for the Administrator account (PGak). Please sign in instead.',
      });
      return;
    }

    // Check if an account with this email already exists in user_profiles
    const { data: existingProfile } = await supabaseAdmin
      .from('user_profiles')
      .select('id')
      .eq('email', cleanEmail)
      .maybeSingle();

    if (existingProfile) {
      res.status(409).json({
        error: 'An account with this email already exists. Please sign in instead.',
      });
      return;
    }

    const cleanFirst = firstName.trim();
    const cleanFamily = familyName.trim();
    const cleanNick = nickname?.trim() || cleanFirst;
    const cleanSchool = school.trim();
    const cleanAvatar = avatar?.trim() || '🐶';

    // 1. Create Supabase Auth user (pre-confirmed so student can sign in immediately)
    const { data: authCreated, error: authErr } = await supabaseAdmin.auth.admin.createUser({
      email: cleanEmail,
      password,
      email_confirm: true,
      user_metadata: {
        display_name: cleanNick,
      },
    });

    if (authErr || !authCreated.user) {
      res.status(400).json({
        error: authErr?.message || 'Could not create student account.',
      });
      return;
    }
    createdAuthUserId = authCreated.user.id;

    // 2. Create Student profile record
    const generatedStudentId = String(Math.floor(6000000000 + Math.random() * 900000000));
    const studentDbRow = studentPatchToDb({
      id: generatedStudentId,
      firstName: cleanFirst,
      familyName: cleanFamily,
      nickname: cleanNick,
      school: cleanSchool,
      cycle,
      avatar: cleanAvatar,
      programmesEnrolled: ['Programme B'],
      status: 'on_plan',
      exited: false,
      deletedAt: null,
    });

    const { data: studentRow, error: studentErr } = await supabaseAdmin
      .from('students')
      .insert(studentDbRow)
      .select('id')
      .single();

    if (studentErr || !studentRow) {
      throw new Error(studentErr?.message || 'Failed to create student profile.');
    }
    createdStudentId = String(studentRow.id);

    // 3. Create linked user_profiles row (ALWAYS role='editor', account_type='student')
    const { error: profileErr } = await supabaseAdmin.from('user_profiles').insert({
      id: createdAuthUserId,
      email: cleanEmail,
      display_name: cleanNick,
      role: 'editor',
      account_type: 'student',
      linked_student_id: createdStudentId,
    });

    if (profileErr) {
      throw new Error(profileErr.message);
    }

    res.status(201).json({
      ok: true,
      email: cleanEmail,
      studentId: createdStudentId,
      displayName: cleanNick,
    });
  } catch (err) {
    // Clean rollback on partial failure
    if (createdStudentId) {
      await supabaseAdmin.from('students').delete().eq('id', createdStudentId);
    }
    if (createdAuthUserId) {
      await supabaseAdmin.auth.admin.deleteUser(createdAuthUserId);
    }
    res.status(500).json({ error: (err as Error).message || 'Registration failed.' });
  }
});

export default router;
