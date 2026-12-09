export type UserRole = 'admin' | 'viewer' | 'editor';
export type AccountType = 'admin' | 'student' | 'parent';

export interface AuthUserProfile {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  accountType: AccountType;
  linkedStudentId: string | null;
}

export interface ProgrammeAAchievement {
  id: string;
  eventType: string;
  awardCategory: string;
  eventNote?: string;
}

export interface ProgrammeAUpdate {
  id: string;
  date: string;
  progressPct: number;
  note: string;
}

export interface ProgrammeAImage {
  id: string;
  name: string;
  path?: string;
  url?: string;
}

export interface ProgrammeAProject {
  id: string;
  coaches: string[];
  projectTitle: string;
  projectSummary: string;
  startDate: string;
  isFinished: boolean;
  progressPct: number;
  lastMeetingDate: string;
  latestUpdate: string;
  progressUpdates: ProgrammeAUpdate[];
  achievements: ProgrammeAAchievement[];
  images: ProgrammeAImage[];
}

export interface ProgrammeADetails {
  projects: ProgrammeAProject[];
}

export interface ProgrammeCSession {
  id: string;
  date: string;
  nextMeetingDate?: string;
  topic?: string;
  meetingActivities?: string;
  strengths?: string;
  areasOfImprovement?: string;
  note?: string;
}

export interface ProgrammeCDetails {
  meetingDate: string;
  nextMeetingDate: string;
  meetingActivities: string;
  strengths: string;
  areasOfImprovement: string;
  sessionHistory: ProgrammeCSession[];
}

export interface AdmissionOutcomes {
  submittedPortfolios: string[];
  interviewOffers: string[];
  offersGiven: string[];
  finalSelection: string;
  isAllDone: boolean;
}

export interface StudentRecord {
  id: string;
  firstName: string;
  familyName: string;
  nickname: string;
  school: string;
  cycle: string;
  programmesEnrolled: string[];
  status?: 'on_plan' | 'concern' | 'urgent';
  exited?: boolean;
  deletedAt?: string | null;
  avatar: string;
  nextApptDate: string;
  nextApptTime: string;
  portfolio1: string;
  portfolio2: string;
  portfolio3: string;
  portfolio4: string;
  portfolio5: string;
  portfolio6: string;
  portfolio7: string;
  portfolio8: string;
  portfolio9: string;
  portfolio10: string;
  planC: string;
  admissionStage: 'none' | 'applied' | 'interviewed' | 'accepted' | 'confirmed';
  admissionOutcomes: AdmissionOutcomes;
  notes?: string;
  progressStatus: Record<string, string>;
  activitiesNA: boolean;
  activityDomainNA: Record<string, boolean>;
  portfolioNA: boolean;
  programmeADetails: ProgrammeADetails;
  programmeBConsults: Record<string, unknown>[];
  programmeCDetails: ProgrammeCDetails;
  academicRecords: Record<string, unknown>[];
  examResults: Record<string, unknown>[];
  activities: Record<string, unknown>[];
  consults: Record<string, unknown>[];
  monthlySummary: string;
  monthlySent?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  author: string;
  isNew: boolean;
  pinned: boolean;
  date: string;
  createdAt: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUserProfile;
    }
  }
}
