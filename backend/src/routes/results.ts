import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { dbRowToStudent } from '../utils/mappers';

const router = Router();

/**
 * GET /api/results?cycle=TCAS%2070
 * - Admin: receives full cohort student rows (names, avatars, IDs, outcomes, Programme A awards).
 * - Student/Parent: receives strictly SERVER-ANONYMISED cohort entries with ZERO PII
 *   (no names, nicknames, schools, IDs, notes, or consults ever leave the server).
 */
router.get('/', async (req, res) => {
  try {
    const user = req.user!;
    const cycleFilter = typeof req.query.cycle === 'string' ? req.query.cycle.trim() : '';

    let query = supabaseAdmin
      .from('students')
      .select('*')
      .is('deleted_at', null)
      .eq('exited', false)
      .order('created_at', { ascending: true });

    if (cycleFilter && cycleFilter !== 'ALL') {
      query = query.eq('cycle', cycleFilter);
    }

    const { data, error } = await query;
    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    const students = (data || []).map(dbRowToStudent);

    if (user.role === 'admin') {
      res.json({
        anonymised: false,
        cohort: cycleFilter || 'ALL',
        entries: students.map((s) => ({
          id: s.id,
          avatar: s.avatar,
          nickname: s.nickname,
          firstName: s.firstName,
          familyName: s.familyName,
          cycle: s.cycle,
          programmesEnrolled: s.programmesEnrolled,
          admissionStage: s.admissionStage,
          admissionOutcomes: s.admissionOutcomes,
          programmeADetails: s.programmeADetails,
        })),
      });
      return;
    }

    // Strict server-side anonymisation for Students & Parents
    const anonymisedEntries = students.map((s, idx) => {
      const projects = Array.isArray(s.programmeADetails?.projects)
        ? s.programmeADetails.projects
        : [];
      const awardsOnly = projects.flatMap((p) =>
        (p.achievements || []).map((a) => ({
          eventType: a.eventType,
          awardCategory: a.awardCategory,
        }))
      );

      return {
        anonymousId: `candidate-${idx + 1}`,
        anonymousLabel: `Candidate #${idx + 1}`,
        cycle: s.cycle,
        programmesEnrolled: s.programmesEnrolled,
        admissionStage: s.admissionStage,
        admissionOutcomes: s.admissionOutcomes,
        programmeAAwards: awardsOnly,
      };
    });

    res.json({
      anonymised: true,
      cohort: cycleFilter || 'ALL',
      entries: anonymisedEntries,
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
