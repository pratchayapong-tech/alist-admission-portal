import { Router } from 'express';
import { isBackendSupabaseReady } from '../config/env';
import { supabaseAdmin } from '../config/supabase';

const router = Router();

/**
 * GET /api/health
 * Lightweight health check that verifies configuration and Supabase connectivity.
 */
router.get('/', async (_req, res) => {
  if (!isBackendSupabaseReady) {
    res.status(503).json({
      ok: false,
      service: 'A-list Admission Consultation API',
      error: 'Missing SUPABASE_SERVICE_ROLE_KEY in backend environment variables.',
    });
    return;
  }

  try {
    const { error } = await supabaseAdmin
      .from('announcements')
      .select('id', { head: true, count: 'exact' });

    if (error) {
      res.status(503).json({ ok: false, database: 'unreachable', error: error.message });
      return;
    }

    res.json({
      ok: true,
      service: 'A-list Admission Consultation API',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({ ok: false, error: (err as Error).message });
  }
});

export default router;
