import { AdmissionOutcomes, ProgrammeADetails, ProgrammeAProject, ProgrammeCDetails } from '../types';

export const ENROLLED_PROGRAMME_OPTIONS = [
  {
    id: 'Programme A',
    shortLabel: 'Programme A',
    fullLabel: 'Programme A (Research and Innovation)',
  },
  {
    id: 'Programme B',
    shortLabel: 'Programme B',
    fullLabel: 'Programme B (Academic & Portfolio Consultation)',
  },
  {
    id: 'Programme C',
    shortLabel: 'Programme C',
    fullLabel: 'Programme C (Interview Preparation)',
  },
];

export const PROGRAMME_A_COACHES = ["P'Putt", "P'Tako", "P'Kato", "P'Gak"];

export const PROGRAMME_A_PROGRESS_STAGES = [
  { value: 0, label: '0% — Not Started / Topic Ideation' },
  { value: 15, label: '15% — Literature Review & Proposal' },
  { value: 30, label: '30% — Methodology & Ethics Approval' },
  { value: 50, label: '50% — Data Collection / Prototype Build' },
  { value: 70, label: '70% — Statistical Analysis & Manuscript Draft' },
  { value: 85, label: '85% — Abstract / Poster Submission Ready' },
  { value: 100, label: '100% — Completed & Presented' },
];

export const PROGRAMME_A_EVENT_TYPES = [
  'National Conference',
  'National Competition',
  'International Conference',
  'International Competition',
];

export const PROGRAMME_A_AWARD_CATEGORIES = [
  'Gold Medal / 1st Prize',
  'Silver Medal / 2nd Prize',
  'Bronze Medal / 3rd Prize',
  'Best Oral Presentation',
  'Best Poster Presentation',
  'Special / Innovation Award',
  'Honourable Mention',
  'Finalist / Shortlisted',
  'Certificate of Participation / Presenter',
];

export const DEFAULT_PROGRAMME_A_PROJECT: ProgrammeAProject = {
  id: 'proj-default',
  coaches: [],
  projectTitle: '',
  projectSummary: '',
  startDate: '',
  isFinished: false,
  progressPct: 0,
  lastMeetingDate: '',
  latestUpdate: '',
  progressUpdates: [],
  achievements: [],
  images: [],
};

export const DEFAULT_PROGRAMME_A_DETAILS: ProgrammeADetails = {
  projects: [{ ...DEFAULT_PROGRAMME_A_PROJECT, id: 'proj-1' }],
};

export const DEFAULT_PROGRAMME_C_DETAILS: ProgrammeCDetails = {
  meetingDate: '',
  nextMeetingDate: '',
  meetingActivities: '',
  strengths: '',
  areasOfImprovement: '',
  sessionHistory: [],
};

export const DEFAULT_ADMISSION_OUTCOMES: AdmissionOutcomes = {
  submittedPortfolios: [],
  interviewOffers: [],
  offersGiven: [],
  finalSelection: '',
  isAllDone: false,
};

export const UNIVERSITY_TARGET_OPTIONS = [
  'Med CU',
  'Med SI',
  'Med RA (MD)',
  'Med RA (MEng)',
  'Med RA (MM)',
  'Med PSMD',
  'Med CMU',
  'Med KKU',
  'Med TU',
  'Med NMU',
  'Med CICM',
  'Med SiGMA',
  'Med SWU-NOTT',
  'Med KMITL',
  'Med ABAC',
  'Med RSU',
  'Med VU',
  'Dent CU',
  'Dent CMU',
  'Dent KKU',
  'Dent SWU',
  'Dent SUT',
  'Dent BUU',
  'Dent MIDS',
  'Dent CICM',
  'Dent KMITL',
  'Dent WU',
  'Pharm CU',
  'Pharm MU',
  'Nurse MU',
  'Nurse TU',
  'Vet CU',
  'Vet KU',
];

export const EXAM_YEARS = Array.from({ length: 15 }, (_, idx) => String(2026 + idx));
export const TCAS_CYCLES = Array.from({ length: 12 }, (_, idx) => `TCAS ${69 + idx}`);

export const A_LEVEL_GRADES = ['A*', 'A', 'B', 'C', 'D', 'E', 'U', 'Pending'];
export const IB_GRADES = ['7', '6', '5', '4', '3', '2', '1', 'Pending'];
export const IB_CORE_POINTS = ['+3', '+2', '+1', '+0', 'Pending'];
export const AP_SCORES = ['5', '4', '3', '2', '1', 'Pending'];
export const GPA_4_GRADES = ['4.00', '3.50', '3.00', '2.50', '2.00', '1.50', '1.00', '0.00', 'Pending'];
export const IGCSE_GRADES = ['A*', 'A', 'B', 'C', 'D', 'E', 'F', 'G', '9', '8', '7', '6', '5', '4', 'Pending'];

export const PROGRESS_STATUS_OPTIONS = [
  { value: '', label: '— Select Status —', pct: null as number | null, color: 'bg-stone-200' },
  { value: 'not_started', label: 'Not Started (<25% · 0%)', pct: 0, color: 'bg-red-600' },
  { value: 'preparing', label: 'In Progress (25–49% · 35%)', pct: 35, color: 'bg-orange-500' },
  { value: 'below_target', label: 'Below Target - Needs Focus (50–74% · 50%)', pct: 50, color: 'bg-yellow-400' },
  { value: 'pending', label: 'Near Target / Pending Result (75–99% · 80%)', pct: 80, color: 'bg-emerald-200' },
  { value: 'on_target', label: 'On Target (100%)', pct: 100, color: 'bg-emerald-600' },
  { value: 'na', label: 'Not Applicable (N/A)', pct: null as number | null, color: 'bg-stone-300' },
];

export const ACTIVITY_CATEGORIES = [
  { id: 'Academic', label: 'Academic', desc: 'Academic Quiz / Olympiad Competition & Workshop Training' },
  { id: 'Research & Innovation', label: 'Research & Innovation', desc: 'Literature Review, Survey, Lab Research & Innovation' },
  { id: 'Medical Experiences', label: 'Medical Experiences', desc: 'Internship/Observership, Shadowing, Volunteer & Skill Training' },
  { id: 'Community Services', label: 'Community Services', desc: 'Community Volunteering, Charity, Public Health & Social Service' },
  { id: 'Teamwork & Leadership', label: 'Teamwork & Leadership', desc: 'Teamwork Activities & Leadership Role Activities' },
  { id: 'Others', label: 'Others', desc: 'Music, Sports, Dance, Performing Arts, Public Speaking & Creative Works' },
];

export const ACTIVITY_TYPES_BY_DOMAIN: Record<string, string[]> = {
  Academic: [
    'Academic Quiz / Olympiad Competition',
    'Academic Workshop / Training Attendance',
  ],
  'Research & Innovation': [
    'Literature review',
    'Survey research',
    'Lab research',
    'Innovation',
  ],
  'Medical Experiences': [
    'Internship/Observership',
    'Shadowing',
    'Volunteer',
    'Skill training',
  ],
  'Community Services': [
    'Community Volunteering',
    'Charity / Fundraising Project',
    'Public Health / Health Promotion Campaign',
    'Environmental / Social Service',
  ],
  'Teamwork & Leadership': [
    'Teamwork Activity',
    'Leadership Role Activity',
  ],
  Others: [
    'Music',
    'Sports',
    'Dance',
    'Performing Arts / Acting',
    'Public Speaking',
    'Creative Works',
    'Others (Please specify)',
  ],
};

export const ACTIVITY_LEVEL_OPTIONS = [
  'Institutional / Organisational Level',
  'National Level',
  'International Level',
];

export const RESEARCH_CONFERENCE_OUTCOME_OPTIONS = [
  'No competition / academic conference participation',
  'Participated in competition / academic conference without award',
  'Participated in competition / academic conference and received an award',
];

export const AVATAR_EMOJIS = ['🐶', '👩‍⚕️', '🐻', '👧', '🦊', '🧑‍⚕️', '🐰', '🐼', '🦁', '🐨'];

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const BIN_RETENTION_DAYS = 30;
