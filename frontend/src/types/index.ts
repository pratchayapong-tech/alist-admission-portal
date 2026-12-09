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

export interface PortalUser {
  id: string;
  email: string;
  name: string;
  role: 'viewer' | 'editor';
  accountType: 'student' | 'parent';
  linkedStudentId: string;
  createdAt?: string;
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

export interface AcademicSubject {
  name: string;
  level?: string;
  grade: string;
}

export interface AcademicRecord {
  id: string;
  system: string;
  term: string;
  dateTaken: string;
  overallScore: string;
  corePoints?: string;
  subjects?: AcademicSubject[];
  details?: string;
}

export interface ExamResult {
  id: string;
  exam: 'IELTS' | 'TBAT' | 'CU-AAT' | 'UCAT' | 'AKAT' | string;
  dateTaken?: string;
  yearTaken?: string;
  rounds?: string[];
  listening?: string;
  reading?: string;
  writing?: string;
  speaking?: string;
  officialObtained?: boolean;
  testType?: string;
  biology?: string;
  chemistry?: string;
  physics?: string;
  math?: string;
  verbal?: string;
  verbalReasoning?: string;
  decisionMaking?: string;
  quantitativeReasoning?: string;
  sjtBand?: string;
  generalAptitude?: string;
  academicAptitude?: string;
  overall: string;
  reportName?: string;
  reportPath?: string;
  reportUrl?: string;
}

export interface ActivityRecord {
  id: string;
  title: string;
  hostOrganisation?: string;
  category: string;
  type: string;
  customType?: string;
  level?: string;
  conferenceOutcome?: string;
  dateRange?: string;
  hours: number;
  outcome?: string;
  hasCost?: 'Yes' | 'No' | string;
  driveLink?: string;
  photoName?: string;
  photoPath?: string;
  photoUrl?: string;
}

export interface ConsultRecord {
  id: string;
  date: string;
  programme?: string;
  topic: string;
  summary: string;
  nextSteps?: string;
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
  programmeBConsults: ConsultRecord[];
  programmeCDetails: ProgrammeCDetails;
  academicRecords: AcademicRecord[];
  examResults: ExamResult[];
  activities: ActivityRecord[];
  consults: ConsultRecord[];
  monthlySummary: string;
  monthlySent?: boolean;
}

export interface AnnouncementRecord {
  id: string;
  title: string;
  body: string;
  author: string;
  isNew: boolean;
  pinned: boolean;
  date: string;
  createdAt?: string;
}

export interface CohortResultEntry {
  id?: string;
  anonymousId?: string;
  anonymousLabel?: string;
  avatar?: string;
  nickname?: string;
  firstName?: string;
  familyName?: string;
  cycle: string;
  programmesEnrolled: string[];
  admissionStage: StudentRecord['admissionStage'];
  admissionOutcomes: AdmissionOutcomes;
  programmeADetails?: ProgrammeADetails;
  programmeAAwards?: { eventType: string; awardCategory: string }[];
}

export interface CohortResultsResponse {
  anonymised: boolean;
  cohort: string;
  entries: CohortResultEntry[];
}
