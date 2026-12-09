import {
  ACTIVITY_CATEGORIES,
  DEFAULT_PROGRAMME_A_PROJECT,
  PROGRESS_STATUS_OPTIONS,
} from '../lib/constants';
import { ExamResult, ProgrammeADetails, ProgrammeAProject, StudentRecord } from '../types';
import { getTodayStr } from './dates';

export function getProgressBarColorClass(pct: number): string {
  const numeric = Number(pct) || 0;
  if (numeric >= 100) return 'bg-emerald-600';
  if (numeric >= 75) return 'bg-emerald-200';
  if (numeric >= 50) return 'bg-yellow-400';
  if (numeric >= 25) return 'bg-orange-500';
  return 'bg-red-600';
}

export function getStudentFullName(s: Pick<StudentRecord, 'firstName' | 'familyName' | 'nickname'>): string {
  return `${s.firstName || ''} ${s.familyName || ''}`.trim() || s.nickname;
}

export function normaliseProgrammeAProjects(
  rawDetails?: ProgrammeADetails | Record<string, any> | null
): ProgrammeAProject[] {
  const details = rawDetails as Record<string, any> | null | undefined;

  if (details && Array.isArray(details.projects) && details.projects.length > 0) {
    return details.projects.map((p: Partial<ProgrammeAProject>, idx: number) => ({
      ...DEFAULT_PROGRAMME_A_PROJECT,
      ...p,
      id: p.id || `proj-${idx + 1}`,
      coaches: Array.isArray(p.coaches) ? p.coaches : [],
      progressUpdates: Array.isArray(p.progressUpdates) ? p.progressUpdates : [],
      achievements: Array.isArray(p.achievements) ? p.achievements : [],
      images: Array.isArray(p.images) ? p.images : [],
    }));
  }

  if (
    details &&
    (details.projectTitle ||
      details.projectSummary ||
      (Array.isArray(details.coaches) && details.coaches.length > 0) ||
      details.latestUpdate)
  ) {
    const legacyUpdates = details.latestUpdate
      ? [
          {
            id: 'pa-upd-legacy',
            date: details.lastMeetingDate || getTodayStr(),
            progressPct: details.progressPct ?? 0,
            note: details.latestUpdate,
          },
        ]
      : [];
    return [
      {
        ...DEFAULT_PROGRAMME_A_PROJECT,
        ...details,
        id: 'proj-1',
        progressUpdates:
          Array.isArray(details.progressUpdates) && details.progressUpdates.length > 0
            ? details.progressUpdates
            : legacyUpdates,
      },
    ];
  }

  return [{ ...DEFAULT_PROGRAMME_A_PROJECT, id: 'proj-1' }];
}

export function calculateStudentProgressPct(student: StudentRecord): number {
  const categories = ['academics', 'IELTS', 'TBAT', 'CU-AAT', 'AKAT', 'UCAT'];
  const values: number[] = [];

  categories.forEach((cat) => {
    const st = student.progressStatus?.[cat];
    const opt = PROGRESS_STATUS_OPTIONS.find((o) => o.value === st);
    if (opt && opt.pct !== null) {
      values.push(opt.pct);
    }
  });

  if (!student.activitiesNA) {
    const naDomains = student.activityDomainNA || {};
    const applicableCategories = ACTIVITY_CATEGORIES.filter((c) => !naDomains[c.id]);
    if (applicableCategories.length > 0) {
      const coveredCats = applicableCategories.filter((c) =>
        (student.activities || []).some((a) => a.category === c.id)
      ).length;
      values.push(Math.round((coveredCats / applicableCategories.length) * 100));
    }
  }

  if (values.length === 0) return 0;
  return Math.round(values.reduce((acc, v) => acc + v, 0) / values.length);
}

export function getExamRecordsByType(student: StudentRecord, examName: string): ExamResult[] {
  return (student.examResults || []).filter((e) => e.exam === examName);
}

export function getLatestExamScore(student: StudentRecord, examName: string): ExamResult | null {
  const matching = getExamRecordsByType(student, examName);
  return matching.length > 0 ? matching[0] : null;
}
