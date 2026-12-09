import { AdmissionOutcomes, AnnouncementRecord, StudentRecord } from '../types';

export const DEFAULT_ADMISSION_OUTCOMES: AdmissionOutcomes = {
  submittedPortfolios: [],
  interviewOffers: [],
  offersGiven: [],
  finalSelection: '',
  isAllDone: false,
};

export const DEFAULT_PROGRAMME_A_DETAILS = {
  projects: [],
};

export const DEFAULT_PROGRAMME_C_DETAILS = {
  meetingDate: '',
  nextMeetingDate: '',
  meetingActivities: '',
  strengths: '',
  areasOfImprovement: '',
  sessionHistory: [],
};

export const DEFAULT_PROGRESS_STATUS: Record<string, string> = {
  academics: '',
  IELTS: '',
  TBAT: '',
  'CU-AAT': '',
  AKAT: '',
  UCAT: '',
};

export function dbRowToStudent(row: Record<string, any>): StudentRecord {
  return {
    id: String(row.id),
    firstName: row.first_name ?? '',
    familyName: row.family_name ?? '',
    nickname: row.nickname ?? '',
    school: row.school ?? '',
    cycle: row.cycle ?? 'TCAS 70',
    programmesEnrolled: Array.isArray(row.programmes_enrolled) ? row.programmes_enrolled : [],
    status: row.status ?? 'on_plan',
    exited: Boolean(row.exited),
    deletedAt: row.deleted_at ?? null,
    avatar: row.avatar ?? '🐶',
    nextApptDate: row.next_appt_date ?? '',
    nextApptTime: row.next_appt_time ?? '',
    portfolio1: row.portfolio_1 ?? '',
    portfolio2: row.portfolio_2 ?? '',
    portfolio3: row.portfolio_3 ?? '',
    portfolio4: row.portfolio_4 ?? '',
    portfolio5: row.portfolio_5 ?? '',
    portfolio6: row.portfolio_6 ?? '',
    portfolio7: row.portfolio_7 ?? '',
    portfolio8: row.portfolio_8 ?? '',
    portfolio9: row.portfolio_9 ?? '',
    portfolio10: row.portfolio_10 ?? '',
    planC: row.plan_c ?? '',
    admissionStage: row.admission_stage ?? 'none',
    admissionOutcomes: {
      ...DEFAULT_ADMISSION_OUTCOMES,
      ...(row.admission_outcomes || {}),
    },
    notes: row.notes ?? '',
    progressStatus: {
      ...DEFAULT_PROGRESS_STATUS,
      ...(row.progress_status || {}),
    },
    activitiesNA: Boolean(row.activities_na),
    activityDomainNA: row.activity_domain_na || {},
    portfolioNA: Boolean(row.portfolio_na),
    programmeADetails: row.programme_a_details || DEFAULT_PROGRAMME_A_DETAILS,
    programmeBConsults: Array.isArray(row.programme_b_consults) ? row.programme_b_consults : [],
    programmeCDetails: {
      ...DEFAULT_PROGRAMME_C_DETAILS,
      ...(row.programme_c_details || {}),
    },
    academicRecords: Array.isArray(row.academic_records) ? row.academic_records : [],
    examResults: Array.isArray(row.exam_results) ? row.exam_results : [],
    activities: Array.isArray(row.activities) ? row.activities : [],
    consults: Array.isArray(row.consults) ? row.consults : [],
    monthlySummary: row.monthly_summary ?? '',
    monthlySent: Boolean(row.monthly_sent),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const CAMEL_TO_SNAKE_MAP: Record<string, string> = {
  id: 'id',
  firstName: 'first_name',
  familyName: 'family_name',
  nickname: 'nickname',
  school: 'school',
  cycle: 'cycle',
  programmesEnrolled: 'programmes_enrolled',
  status: 'status',
  exited: 'exited',
  deletedAt: 'deleted_at',
  avatar: 'avatar',
  nextApptDate: 'next_appt_date',
  nextApptTime: 'next_appt_time',
  portfolio1: 'portfolio_1',
  portfolio2: 'portfolio_2',
  portfolio3: 'portfolio_3',
  portfolio4: 'portfolio_4',
  portfolio5: 'portfolio_5',
  portfolio6: 'portfolio_6',
  portfolio7: 'portfolio_7',
  portfolio8: 'portfolio_8',
  portfolio9: 'portfolio_9',
  portfolio10: 'portfolio_10',
  planC: 'plan_c',
  admissionStage: 'admission_stage',
  admissionOutcomes: 'admission_outcomes',
  notes: 'notes',
  progressStatus: 'progress_status',
  activitiesNA: 'activities_na',
  activityDomainNA: 'activity_domain_na',
  portfolioNA: 'portfolio_na',
  programmeADetails: 'programme_a_details',
  programmeBConsults: 'programme_b_consults',
  programmeCDetails: 'programme_c_details',
  academicRecords: 'academic_records',
  examResults: 'exam_results',
  activities: 'activities',
  consults: 'consults',
  monthlySummary: 'monthly_summary',
  monthlySent: 'monthly_sent',
};

export function studentPatchToDb(patch: Record<string, unknown>): Record<string, unknown> {
  const dbObj: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(patch)) {
    const col = CAMEL_TO_SNAKE_MAP[key];
    if (col && value !== undefined) {
      dbObj[col] = value;
    }
  }
  return dbObj;
}

export function dbRowToAnnouncement(row: Record<string, any>): AnnouncementRecord {
  const created = row.created_at ? new Date(row.created_at) : new Date();
  const formatted = created.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return {
    id: String(row.id),
    title: row.title ?? '',
    body: row.body ?? '',
    author: row.author ?? 'PGak',
    isNew: Boolean(row.is_new),
    pinned: Boolean(row.pinned),
    date: formatted,
    createdAt: row.created_at ?? created.toISOString(),
  };
}
