import { Router } from 'express';
import { z } from 'zod';
import { supabaseAdmin } from '../config/supabase';
import { requireAdmin } from '../middleware/requireAdmin';
import { dbRowToAnnouncement } from '../utils/mappers';

const router = Router();

/**
 * GET /api/announcements
 * Lists announcements ordered by pinned first, then newest.
 */
router.get('/', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('announcements')
      .select('*')
      .order('pinned', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    res.json({ announcements: (data || []).map(dbRowToAnnouncement) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

const createAnnouncementSchema = z.object({
  title: z.string().min(1).max(200),
  body: z.string().min(1).max(5000),
  pinned: z.boolean().optional(),
});

/**
 * POST /api/announcements (Admin-only)
 */
router.post('/', requireAdmin, async (req, res) => {
  try {
    const parsed = createAnnouncementSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Title and message body are required.' });
      return;
    }

    const { data, error } = await supabaseAdmin
      .from('announcements')
      .insert({
        title: parsed.data.title.trim(),
        body: parsed.data.body.trim(),
        author: req.user?.displayName || 'PGak',
        is_new: true,
        pinned: Boolean(parsed.data.pinned),
      })
      .select('*')
      .single();

    if (error || !data) {
      res.status(500).json({ error: error?.message || 'Failed to publish announcement.' });
      return;
    }

    res.status(201).json({ announcement: dbRowToAnnouncement(data) });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * DELETE /api/announcements/:id (Admin-only)
 */
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('announcements')
      .delete()
      .eq('id', String(req.params.id));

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
