import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { supabaseAdmin, supabaseAuth } from '../config/supabase';
import { AccountType, UserRole } from '../types';

/**
 * Authenticates every protected API request using the Supabase Bearer JWT,
 * then loads the user's role and linked student ID from `public.user_profiles`.
 *
 * Sole Admin bootstrap:
 * If the authenticated user's email matches ADMIN_EMAIL (PGak) and no admin row
 * exists in `user_profiles` yet, automatically provisions PGak's single admin row.
 */
export async function authenticateRequest(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      res.status(401).json({ error: 'Missing Authorization Bearer token.' });
      return;
    }

    const { data: authData, error: authError } = await supabaseAuth.auth.getUser(token);
    if (authError || !authData?.user) {
      res.status(401).json({ error: 'Invalid or expired session token.' });
      return;
    }

    let { data: profile, error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .select('id, email, display_name, role, account_type, linked_student_id')
      .eq('id', authData.user.id)
      .maybeSingle();

    // Auto-provision sole Admin (PGak) on first sign-in if email matches ADMIN_EMAIL
    const authEmail = (authData.user.email || '').trim().toLowerCase();
    if (!profile && authEmail && authEmail === env.adminEmail) {
      const { count: existingAdmins } = await supabaseAdmin
        .from('user_profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'admin');

      if (!existingAdmins || existingAdmins === 0) {
        const { data: insertedAdmin, error: insertErr } = await supabaseAdmin
          .from('user_profiles')
          .insert({
            id: authData.user.id,
            email: authEmail,
            display_name: env.adminDisplayName,
            role: 'admin',
            account_type: 'admin',
            linked_student_id: null,
          })
          .select('id, email, display_name, role, account_type, linked_student_id')
          .single();

        if (!insertErr && insertedAdmin) {
          profile = insertedAdmin;
          profileError = null;
        }
      }
    }

    if (profileError || !profile) {
      res.status(403).json({
        error:
          'Account is authenticated in Supabase Auth but has no portal profile yet. Please register via Student Sign Up or contact PGak.',
      });
      return;
    }

    req.user = {
      id: String(profile.id),
      email: String(profile.email),
      displayName: String(profile.display_name || env.adminDisplayName),
      role: profile.role as UserRole,
      accountType: profile.account_type as AccountType,
      linkedStudentId: profile.linked_student_id ? String(profile.linked_student_id) : null,
    };

    next();
  } catch (err) {
    console.error('Authentication error:', err);
    res.status(500).json({ error: 'Authentication verification failed.' });
  }
}
