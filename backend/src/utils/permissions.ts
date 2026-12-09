import { StudentRecord } from '../types';

/**
 * Fields that Student/Parent accounts with the 'editor' role are allowed to update
 * on their own linked student profile.
 *
 * Strictly Admin-only fields (PGak only):
 * - status (Care Status — hidden from students/parents)
 * - notes (Advisor Notes — hidden from students/parents)
 * - admissionOutcomes, admissionStage (Admin-only)
 * - consults, programmeBConsults, programmeADetails, programmeCDetails
 * - monthlySummary, monthlySent, nextApptDate, nextApptTime
 * - exited, deletedAt, programmesEnrolled, progressStatus
 */
export const EDITOR_ALLOWED_STUDENT_FIELDS = new Set<string>([
  'firstName',
  'familyName',
  'nickname',
  'school',
  'cycle',
  'avatar',
  'academicRecords',
  'examResults',
  'activities',
  'portfolio1',
  'portfolio2',
  'portfolio3',
  'portfolio4',
  'portfolio5',
  'portfolio6',
  'portfolio7',
  'portfolio8',
  'portfolio9',
  'portfolio10',
  'planC',
]);

/**
 * Filters an incoming PATCH payload for Student/Parent 'editor' users,
 * returning only whitelisted fields and rejecting unauthorized keys.
 */
export function filterEditorPatch(payload: Record<string, unknown>): {
  allowedPatch: Record<string, unknown>;
  rejectedKeys: string[];
} {
  const allowedPatch: Record<string, unknown> = {};
  const rejectedKeys: string[] = [];

  for (const [key, value] of Object.entries(payload)) {
    if (EDITOR_ALLOWED_STUDENT_FIELDS.has(key)) {
      allowedPatch[key] = value;
    } else {
      rejectedKeys.push(key);
    }
  }

  return { allowedPatch, rejectedKeys };
}

/**
 * Strips private Admin-only fields (Advisor Notes, Care Status, Exited/Bin flags,
 * Monthly Sent status) before sending a student record to a Student or Parent account.
 */
export function sanitizeStudentForMember(student: StudentRecord): StudentRecord {
  const clone: StudentRecord = { ...student };
  delete clone.notes;
  delete clone.status;
  delete clone.exited;
  delete clone.deletedAt;
  delete clone.monthlySent;
  return clone;
}
