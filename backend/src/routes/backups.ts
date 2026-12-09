import { Router } from 'express';
import { supabaseAdmin } from '../config/supabase';
import { requireAdmin } from '../middleware/requireAdmin';
import { StudentRecord } from '../types';
import { dbRowToAnnouncement, dbRowToStudent, studentPatchToDb } from '../utils/mappers';

const router = Router();
router.use(requireAdmin);

const PROGRESS_PCT_MAP: Record<string, number> = {
  not_started: 0,
  preparing: 35,
  below_target: 50,
  pending: 80,
  on_target: 100,
};

const ACTIVITY_DOMAIN_IDS = [
  'Academic',
  'Research & Innovation',
  'Medical Experiences',
  'Community Services',
  'Teamwork & Leadership',
  'Others',
];

function calcProgressPct(student: StudentRecord): number {
  const categories = ['academics', 'IELTS', 'TBAT', 'CU-AAT', 'AKAT', 'UCAT'];
  const values: number[] = [];

  for (const cat of categories) {
    const st = student.progressStatus?.[cat];
    if (st && st in PROGRESS_PCT_MAP) {
      values.push(PROGRESS_PCT_MAP[st]);
    }
  }

  if (!student.activitiesNA) {
    const naMap = student.activityDomainNA || {};
    const applicable = ACTIVITY_DOMAIN_IDS.filter((id) => !naMap[id]);
    if (applicable.length > 0) {
      const covered = applicable.filter((id) =>
        (student.activities || []).some((a) => (a as Record<string, unknown>).category === id)
      ).length;
      values.push(Math.round((covered / applicable.length) * 100));
    }
  }

  if (values.length === 0) return 0;
  return Math.round(values.reduce((a, b) => a + b, 0) / values.length);
}

function escapeCsvField(value: unknown): string {
  const str = String(value ?? '');
  if (str.includes('"') || str.includes(',') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * GET /api/backups/csv (Admin-only)
 */
router.get('/csv', async (_req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('students')
      .select('*')
      .is('deleted_at', null)
      .order('nickname', { ascending: true });

    if (error) {
      res.status(500).json({ error: error.message });
      return;
    }

    const students = (data || []).map(dbRowToStudent);
    const headers = [
      'Student ID',
      'Nickname',
      'First Name',
      'Family Name',
      'School',
      'TCAS Cycle',
      'Programmes Enrolled',
      'Care Status',
      'Progress %',
      'Plan A',
      'Plan B',
      'Plan C',
      'Submitted Portfolios',
      'Interview Offers',
      'Offers Given',
      'Confirmed Seat',
      'All Done',
      'Next Appointment',
      'Monthly Summary',
    ];

    const rows = students.map((s) => {
      const out = s.admissionOutcomes;
      const planA = [s.portfolio1, s.portfolio2, s.portfolio3, s.portfolio4, s.portfolio5]
        .filter(Boolean)
        .join(' | ');
      const planB = [s.portfolio6, s.portfolio7, s.portfolio8, s.portfolio9, s.portfolio10]
        .filter(Boolean)
        .join(' | ');

      return [
        s.id,
        s.nickname,
        s.firstName,
        s.familyName,
        s.school,
        s.cycle,
        (s.programmesEnrolled || []).join(' | '),
        s.status || 'on_plan',
        `${calcProgressPct(s)}%`,
        planA,
        planB,
        s.planC || '',
        (out.submittedPortfolios || []).join(' | '),
        (out.interviewOffers || []).join(' | '),
        (out.offersGiven || []).join(' | '),
        out.finalSelection || '',
        out.isAllDone ? 'Yes' : 'No',
        s.nextApptDate ? `${s.nextApptDate} (${s.nextApptTime || ''})` : '',
        s.monthlySummary || '',
      ]
        .map(escapeCsvField)
        .join(',');
    });

    const csv = [headers.map(escapeCsvField).join(','), ...rows].join('\n');
    const dateStamp = new Date().toISOString().slice(0, 10);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="alist-admission-backup-${dateStamp}.csv"`
    );
    res.send(csv);
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * GET /api/backups/json (Admin-only)
 */
router.get('/json', async (_req, res) => {
  try {
    const [studentsRes, annRes, usersRes] = await Promise.all([
      supabaseAdmin.from('students').select('*').is('deleted_at', null),
      supabaseAdmin.from('announcements').select('*').order('created_at', { ascending: false }),
      supabaseAdmin
        .from('user_profiles')
        .select('id, email, display_name, role, account_type, linked_student_id')
        .neq('role', 'admin'),
    ]);

    if (studentsRes.error) {
      res.status(500).json({ error: studentsRes.error.message });
      return;
    }

    res.json({
      exportedAt: new Date().toISOString(),
      portal: 'A-list Admission Consultation',
      students: (studentsRes.data || []).map(dbRowToStudent),
      announcements: (annRes.data || []).map(dbRowToAnnouncement),
      portalUsers: usersRes.data || [],
    });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

/**
 * POST /api/backups/restore (Admin-only)
 * Upserts student records from a downloaded JSON backup file.
 */
router.post('/restore', async (req, res) => {
  try {
    const body = req.body as { students?: Record<string, unknown>[] };
    if (!body || !Array.isArray(body.students)) {
      res.status(400).json({ error: 'Backup JSON must contain a "students" array.' });
      return;
    }

    const dbRows = body.students
      .filter((s) => s && typeof s.id === 'string' && s.id.trim().length > 0)
      .map((s) => studentPatchToDb({ ...s, deletedAt: s.deletedAt ?? null }));

    if (dbRows.length === 0) {
      res.status(400).json({ error: 'No valid student records found in backup file.' });
      return;
    }

    const { error } = await supabaseAdmin
      .from('students')
      .upsert(dbRows, { onConflict: 'id' });

    if (error) {
      res.status(400).json({ error: error.message });
      return;
    }

    res.json({ ok: true, restoredCount: dbRows.length });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
