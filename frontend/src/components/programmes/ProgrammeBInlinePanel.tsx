import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, Upload } from 'lucide-react';
import { api } from '../../lib/api';
import {
  A_LEVEL_GRADES,
  ACTIVITY_CATEGORIES,
  ACTIVITY_LEVEL_OPTIONS,
  ACTIVITY_TYPES_BY_DOMAIN,
  AP_SCORES,
  EXAM_YEARS,
  GPA_4_GRADES,
  IB_CORE_POINTS,
  IB_GRADES,
  RESEARCH_CONFERENCE_OUTCOME_OPTIONS,
} from '../../lib/constants';
import { AcademicRecord, ActivityRecord, ConsultRecord, ExamResult } from '../../types';
import { formatDateDisplay, getTodayStr } from '../../utils/dates';
import { StoredFileLink } from '../common/StoredFileViewer';
import { PlanABCSection } from './PlanABCSection';

export interface ProgrammeBInlinePanelProps {
  studentId?: string;
  isAdmin?: boolean;
  canEditPortfolio?: boolean;
  academicRecords?: AcademicRecord[];
  onAddAcademicRecord?: (record: AcademicRecord) => void;
  onDeleteAcademicRecord?: (id: string) => void;
  examResults?: ExamResult[];
  onAddExamRecord?: (record: ExamResult) => void;
  onDeleteExamRecord?: (id: string) => void;
  activities?: ActivityRecord[];
  onAddActivity?: (record: ActivityRecord) => void;
  onDeleteActivity?: (id: string) => void;
  portfolio1?: string;
  onChangePortfolio1?: (v: string) => void;
  portfolio2?: string;
  onChangePortfolio2?: (v: string) => void;
  portfolio3?: string;
  onChangePortfolio3?: (v: string) => void;
  portfolio4?: string;
  onChangePortfolio4?: (v: string) => void;
  portfolio5?: string;
  onChangePortfolio5?: (v: string) => void;
  portfolio6?: string;
  onChangePortfolio6?: (v: string) => void;
  portfolio7?: string;
  onChangePortfolio7?: (v: string) => void;
  portfolio8?: string;
  onChangePortfolio8?: (v: string) => void;
  portfolio9?: string;
  onChangePortfolio9?: (v: string) => void;
  portfolio10?: string;
  onChangePortfolio10?: (v: string) => void;
  planC?: string;
  onChangePlanC?: (v: string) => void;
  consultNotes?: ConsultRecord[];
  onDeleteConsultNote?: (id: string) => void;
}

export function ProgrammeBInlinePanel({
  studentId,
  isAdmin = true,
  canEditPortfolio = true,
  academicRecords = [],
  onAddAcademicRecord = () => {},
  onDeleteAcademicRecord = () => {},
  examResults = [],
  onAddExamRecord = () => {},
  onDeleteExamRecord = () => {},
  activities = [],
  onAddActivity = () => {},
  onDeleteActivity = () => {},
  portfolio1 = '',
  onChangePortfolio1 = () => {},
  portfolio2 = '',
  onChangePortfolio2 = () => {},
  portfolio3 = '',
  onChangePortfolio3 = () => {},
  portfolio4 = '',
  onChangePortfolio4 = () => {},
  portfolio5 = '',
  onChangePortfolio5 = () => {},
  portfolio6 = '',
  onChangePortfolio6 = () => {},
  portfolio7 = '',
  onChangePortfolio7 = () => {},
  portfolio8 = '',
  onChangePortfolio8 = () => {},
  portfolio9 = '',
  onChangePortfolio9 = () => {},
  portfolio10 = '',
  onChangePortfolio10 = () => {},
  planC = '',
  onChangePlanC = () => {},
  consultNotes = [],
  onDeleteConsultNote = () => {},
}: ProgrammeBInlinePanelProps) {
  const canEdit = isAdmin || canEditPortfolio;
  const todayStr = getTodayStr();
  const currentMonth = todayStr.slice(0, 7);

  const [gradeSystem, setGradeSystem] = useState('A-Level');
  const [gradeTerm, setGradeTerm] = useState('');
  const [gradeDate, setGradeDate] = useState(currentMonth);
  const [aLevelGrades, setALevelGrades] = useState<Record<string, string>>({
    Biology: '',
    Chemistry: '',
    Mathematics: '',
    Physics: '',
  });
  const [gpa4Grades, setGpa4Grades] = useState<Record<string, string>>({
    Biology: '',
    Chemistry: '',
    Physics: '',
    Mathematics: '',
    gpax: '',
  });
  const [ibSubjects, setIbSubjects] = useState(
    Array.from({ length: 6 }, (_, i) => ({
      name: i === 0 ? 'Biology' : i === 1 ? 'Chemistry' : '',
      level: 'HL',
      grade: '',
    }))
  );
  const [ibCore, setIbCore] = useState('+0');
  const [apGrades, setApGrades] = useState<Record<string, string>>({
    Biology: '',
    Chemistry: '',
    Physics: '',
    Calculus: '',
  });
  const [igcseSummary, setIgcseSummary] = useState('');

  const [activeTest, setActiveTest] = useState<'IELTS' | 'TBAT' | 'CU-AAT' | 'UCAT' | 'AKAT'>('IELTS');
  const [uploadingExamFile, setUploadingExamFile] = useState(false);
  const [ieltsForm, setIeltsForm] = useState({
    listening: '',
    reading: '',
    writing: '',
    speaking: '',
    overall: '',
    dateTaken: todayStr,
    officialObtained: true,
    testType: 'Academic',
    reportName: '',
    reportPath: '',
  });
  const [tbatForm, setTbatForm] = useState({
    biology: '',
    chemistry: '',
    physics: '',
    overall: '',
    yearTaken: String(new Date().getFullYear()),
    rounds: ['October'],
    reportName: '',
    reportPath: '',
  });
  const [cuaatForm, setCuaatForm] = useState({
    math: '',
    verbal: '',
    overall: '',
    yearTaken: String(new Date().getFullYear()),
    rounds: ['October'],
    reportName: '',
    reportPath: '',
  });
  const [ucatForm, setUcatForm] = useState({
    verbalReasoning: '',
    decisionMaking: '',
    quantitativeReasoning: '',
    sjtBand: 'Band 1',
    overall: '',
    yearTaken: String(new Date().getFullYear()),
    reportName: '',
    reportPath: '',
  });
  const [akatForm, setAkatForm] = useState({
    generalAptitude: '',
    academicAptitude: '',
    overall: '',
    yearTaken: String(new Date().getFullYear()),
    rounds: ['November'],
    reportName: '',
    reportPath: '',
  });

  const [actTitle, setActTitle] = useState('');
  const [actHost, setActHost] = useState('');
  const [actDomain, setActDomain] = useState('Academic');
  const [actCategory, setActCategory] = useState(ACTIVITY_TYPES_BY_DOMAIN.Academic[0]);
  const [actCustomCategory, setActCustomCategory] = useState('');
  const [actLevel, setActLevel] = useState(ACTIVITY_LEVEL_OPTIONS[0]);
  const [actConferenceOutcome, setActConferenceOutcome] = useState(
    RESEARCH_CONFERENCE_OUTCOME_OPTIONS[0]
  );
  const [actDateRange, setActDateRange] = useState('');
  const [actHours, setActHours] = useState('');
  const [actOutcome, setActOutcome] = useState('');
  const [actCost, setActCost] = useState('No');
  const [actDriveLink, setActDriveLink] = useState('');
  const [actPhotoName, setActPhotoName] = useState('');
  const [actPhotoPath, setActPhotoPath] = useState('');
  const [uploadingActPhoto, setUploadingActPhoto] = useState(false);

  const handleExamReportUpload = async (
    file: File | undefined,
    onDone: (meta: { name: string; path: string }) => void
  ) => {
    if (!file) return;
    if (!studentId) {
      onDone({ name: file.name, path: '' });
      return;
    }
    setUploadingExamFile(true);
    try {
      const uploaded = await api.uploadStudentFile(studentId, 'exams', file);
      onDone(uploaded);
    } catch (err) {
      alert((err as Error).message || 'Could not upload report file.');
    } finally {
      setUploadingExamFile(false);
    }
  };

  const handleActivityPhotoUpload = async (file: File | undefined) => {
    if (!file) return;
    if (!studentId) {
      setActPhotoName(file.name);
      return;
    }
    setUploadingActPhoto(true);
    try {
      const uploaded = await api.uploadStudentFile(studentId, 'activities', file);
      setActPhotoName(uploaded.name);
      setActPhotoPath(uploaded.path);
    } catch (err) {
      alert((err as Error).message || 'Could not upload photo.');
    } finally {
      setUploadingActPhoto(false);
    }
  };

  const handleSaveGradeInline = () => {
    let subjects: { name: string; level?: string; grade: string }[] = [];
    let overallScore = '';
    let details = '';
    let corePoints: string | undefined;

    if (gradeSystem === 'A-Level') {
      subjects = ['Biology', 'Chemistry', 'Mathematics', 'Physics'].map((name) => ({
        name,
        grade: aLevelGrades[name] || '—',
      }));
      overallScore = subjects.map((s) => s.grade).join(', ');
      details = subjects.map((s) => `${s.name}: ${s.grade}`).join(' · ');
    } else if (gradeSystem === '4.00 Grading System') {
      subjects = ['Biology', 'Chemistry', 'Physics', 'Mathematics'].map((name) => ({
        name,
        grade: gpa4Grades[name] || '—',
      }));
      overallScore = gpa4Grades.gpax || '—';
      details = `${subjects.map((s) => `${s.name}: ${s.grade}`).join(' · ')} · GPAX: ${gpa4Grades.gpax || '—'}`;
    } else if (gradeSystem === 'IB (International Baccalaureate)') {
      subjects = ibSubjects.map((s, idx) => ({
        name: s.name.trim() || `Subject ${idx + 1}`,
        level: s.level,
        grade: s.grade || '—',
      }));
      const sumPts = ibSubjects.reduce((acc, s) => acc + (parseInt(s.grade, 10) || 0), 0);
      const bonusNum = parseInt((ibCore || '').replace('+', ''), 10) || 0;
      corePoints = ibCore;
      overallScore = `${sumPts + bonusNum} / 45 Points`;
      details = `${subjects.map((s) => `${s.name} (${s.level}): ${s.grade}`).join(' · ')} · TOK/EE: ${ibCore}`;
    } else if (gradeSystem === 'AP (Advanced Placement)') {
      subjects = ['Biology', 'Chemistry', 'Physics', 'Calculus'].map((name) => ({
        name,
        grade: apGrades[name] || '—',
      }));
      overallScore = subjects.map((s) => `${s.name.slice(0, 4)}: ${s.grade}`).join(', ');
      details = subjects.map((s) => `${s.name}: ${s.grade}`).join(' · ');
    } else {
      overallScore = igcseSummary.trim() || 'IGCSE Recorded';
      details = igcseSummary.trim() || 'IGCSE grades';
    }

    onAddAcademicRecord({
      id: `ac-${Date.now()}`,
      system: gradeSystem,
      term: gradeTerm.trim() || `${gradeSystem} Record`,
      dateTaken: gradeDate,
      overallScore,
      corePoints,
      subjects,
      details,
    });
    setGradeTerm('');
  };

  const handleSaveStandardisedTest = () => {
    if (activeTest === 'IELTS') {
      const computedOverall =
        ieltsForm.overall.trim() ||
        (() => {
          const nums = [ieltsForm.listening, ieltsForm.reading, ieltsForm.writing, ieltsForm.speaking]
            .map((v) => parseFloat(v))
            .filter((n) => !Number.isNaN(n));
          if (nums.length === 0) return '—';
          const avg = nums.reduce((a, b) => a + b, 0) / nums.length;
          return (Math.round(avg * 2) / 2).toFixed(1);
        })();

      onAddExamRecord({
        id: `ex-ielts-${Date.now()}`,
        exam: 'IELTS',
        listening: ieltsForm.listening.trim(),
        reading: ieltsForm.reading.trim(),
        writing: ieltsForm.writing.trim(),
        speaking: ieltsForm.speaking.trim(),
        overall: computedOverall,
        dateTaken: ieltsForm.dateTaken || todayStr,
        officialObtained: ieltsForm.officialObtained,
        testType: ieltsForm.testType,
        reportName: ieltsForm.reportName,
        reportPath: ieltsForm.reportPath,
      });
      setIeltsForm((prev) => ({
        ...prev,
        listening: '',
        reading: '',
        writing: '',
        speaking: '',
        overall: '',
        reportName: '',
        reportPath: '',
      }));
      return;
    }

    if (activeTest === 'TBAT') {
      const bio = parseFloat(tbatForm.biology) || 0;
      const chem = parseFloat(tbatForm.chemistry) || 0;
      const phys = parseFloat(tbatForm.physics) || 0;
      const total = tbatForm.overall.trim() || String(bio + chem + phys || '—');
      onAddExamRecord({
        id: `ex-tbat-${Date.now()}`,
        exam: 'TBAT',
        biology: tbatForm.biology.trim(),
        chemistry: tbatForm.chemistry.trim(),
        physics: tbatForm.physics.trim(),
        overall: total,
        yearTaken: tbatForm.yearTaken,
        rounds: tbatForm.rounds,
        reportName: tbatForm.reportName,
        reportPath: tbatForm.reportPath,
      });
      setTbatForm((prev) => ({
        ...prev,
        biology: '',
        chemistry: '',
        physics: '',
        overall: '',
        reportName: '',
        reportPath: '',
      }));
      return;
    }

    if (activeTest === 'CU-AAT') {
      const math = parseFloat(cuaatForm.math) || 0;
      const verb = parseFloat(cuaatForm.verbal) || 0;
      const total = cuaatForm.overall.trim() || String(math + verb || '—');
      onAddExamRecord({
        id: `ex-cuaat-${Date.now()}`,
        exam: 'CU-AAT',
        math: cuaatForm.math.trim(),
        verbal: cuaatForm.verbal.trim(),
        overall: total,
        yearTaken: cuaatForm.yearTaken,
        rounds: cuaatForm.rounds,
        reportName: cuaatForm.reportName,
        reportPath: cuaatForm.reportPath,
      });
      setCuaatForm((prev) => ({
        ...prev,
        math: '',
        verbal: '',
        overall: '',
        reportName: '',
        reportPath: '',
      }));
      return;
    }

    if (activeTest === 'UCAT') {
      const vr = parseFloat(ucatForm.verbalReasoning) || 0;
      const dm = parseFloat(ucatForm.decisionMaking) || 0;
      const qr = parseFloat(ucatForm.quantitativeReasoning) || 0;
      const sum = vr + dm + qr;
      const overallText = ucatForm.overall.trim() || `${sum > 0 ? sum : '—'} · ${ucatForm.sjtBand}`;
      onAddExamRecord({
        id: `ex-ucat-${Date.now()}`,
        exam: 'UCAT',
        verbalReasoning: ucatForm.verbalReasoning.trim(),
        decisionMaking: ucatForm.decisionMaking.trim(),
        quantitativeReasoning: ucatForm.quantitativeReasoning.trim(),
        sjtBand: ucatForm.sjtBand,
        overall: overallText,
        yearTaken: ucatForm.yearTaken,
        reportName: ucatForm.reportName,
        reportPath: ucatForm.reportPath,
      });
      setUcatForm((prev) => ({
        ...prev,
        verbalReasoning: '',
        decisionMaking: '',
        quantitativeReasoning: '',
        overall: '',
        reportName: '',
        reportPath: '',
      }));
      return;
    }

    onAddExamRecord({
      id: `ex-akat-${Date.now()}`,
      exam: 'AKAT',
      generalAptitude: akatForm.generalAptitude.trim(),
      academicAptitude: akatForm.academicAptitude.trim(),
      overall: akatForm.overall.trim() || '—',
      yearTaken: akatForm.yearTaken,
      rounds: akatForm.rounds,
      reportName: akatForm.reportName,
      reportPath: akatForm.reportPath,
    });
    setAkatForm((prev) => ({
      ...prev,
      generalAptitude: '',
      academicAptitude: '',
      overall: '',
      reportName: '',
      reportPath: '',
    }));
  };

  const handleAddInlineActivity = () => {
    if (!actTitle.trim()) return;
    onAddActivity({
      id: `act-${Date.now()}`,
      title: actTitle.trim(),
      hostOrganisation: actHost.trim(),
      category: actDomain,
      type: actCategory,
      customType: actCategory === 'Others (Please specify)' ? actCustomCategory.trim() : '',
      level: actDomain === 'Academic' || actDomain === 'Research & Innovation' ? actLevel : '',
      conferenceOutcome: actDomain === 'Research & Innovation' ? actConferenceOutcome : '',
      dateRange: actDateRange.trim(),
      hours: Number(actHours) || 0,
      outcome: actOutcome.trim(),
      hasCost: actCost,
      driveLink: actDriveLink.trim(),
      photoName: actPhotoName,
      photoPath: actPhotoPath,
    });
    setActTitle('');
    setActHost('');
    setActDateRange('');
    setActHours('');
    setActOutcome('');
    setActDriveLink('');
    setActPhotoName('');
    setActPhotoPath('');
    setActCustomCategory('');
  };

  return (
    <div className="rounded-2xl border border-[#121214]/25 bg-[#FAF8F8] shadow-2xs space-y-5 p-4 sm:p-5 text-xs">
      <div className="bg-[#121214] text-white px-4 py-3 rounded-xl flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-rose-300" />
          <span className="font-extrabold text-sm">
            Programme B: Academic & Portfolio Consultation
          </span>
        </div>
        <span className="text-[11px] text-rose-200 font-semibold">
          School Grades · Standardised Tests · Target Plans · Portfolio Activities
        </span>
      </div>

      {/* 1. School Grades */}
      <div className="p-4 rounded-2xl bg-white border border-[#E5DCDE] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-extrabold text-sm text-[#121214]">
            1. School Grades ({academicRecords.length} saved)
          </span>
          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <select
                value={gradeSystem}
                onChange={(e) => setGradeSystem(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#DFD5D7] bg-white font-bold text-[#121214]"
              >
                <option value="A-Level">A-Level</option>
                <option value="IB (International Baccalaureate)">IB (International Baccalaureate)</option>
                <option value="AP (Advanced Placement)">AP (Advanced Placement)</option>
                <option value="4.00 Grading System">4.00 Grading System</option>
                <option value="IGCSE">IGCSE</option>
              </select>
              <input
                type="text"
                value={gradeTerm}
                onChange={(e) => setGradeTerm(e.target.value)}
                placeholder="Term / Session (e.g., Year 13)"
                className="px-3 py-1.5 rounded-xl border border-[#DFD5D7]"
              />
              <input
                type="month"
                value={gradeDate}
                onChange={(e) => setGradeDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-[#DFD5D7]"
              />
            </div>
          )}
        </div>

        {canEdit && (
          <>
            {gradeSystem === 'A-Level' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {['Biology', 'Chemistry', 'Mathematics', 'Physics'].map((subj) => (
                  <div key={subj}>
                    <label className="block font-bold text-[#121214] mb-1">{subj}</label>
                    <select
                      value={aLevelGrades[subj]}
                      onChange={(e) => setALevelGrades({ ...aLevelGrades, [subj]: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                    >
                      <option value="">— Grade —</option>
                      {A_LEVEL_GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {gradeSystem === '4.00 Grading System' && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {['Biology', 'Chemistry', 'Physics', 'Mathematics'].map((subj) => (
                  <div key={subj}>
                    <label className="block font-bold text-[#121214] mb-1">{subj}</label>
                    <select
                      value={gpa4Grades[subj]}
                      onChange={(e) => setGpa4Grades({ ...gpa4Grades, [subj]: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                    >
                      <option value="">— GPA —</option>
                      {GPA_4_GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  </div>
                ))}
                <div>
                  <label className="block font-bold text-[#7A182B] mb-1">Overall GPAX</label>
                  <input
                    type="text"
                    value={gpa4Grades.gpax}
                    onChange={(e) => setGpa4Grades({ ...gpa4Grades, gpax: e.target.value })}
                    placeholder="e.g., 3.94"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] font-bold"
                  />
                </div>
              </div>
            )}

            {gradeSystem === 'IB (International Baccalaureate)' && (
              <div className="space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ibSubjects.map((sub, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 bg-[#FAF8F8] p-2 rounded-xl border border-stone-200">
                      <input
                        type="text"
                        value={sub.name}
                        onChange={(e) => {
                          const next = [...ibSubjects];
                          next[idx] = { ...next[idx], name: e.target.value };
                          setIbSubjects(next);
                        }}
                        placeholder={`Subject ${idx + 1}`}
                        className="flex-1 px-2.5 py-1.5 rounded-lg border border-[#DFD5D7] bg-white"
                      />
                      <select
                        value={sub.level}
                        onChange={(e) => {
                          const next = [...ibSubjects];
                          next[idx] = { ...next[idx], level: e.target.value };
                          setIbSubjects(next);
                        }}
                        className="px-2 py-1.5 rounded-lg border border-[#DFD5D7] bg-white font-bold"
                      >
                        <option value="HL">HL</option>
                        <option value="SL">SL</option>
                      </select>
                      <select
                        value={sub.grade}
                        onChange={(e) => {
                          const next = [...ibSubjects];
                          next[idx] = { ...next[idx], grade: e.target.value };
                          setIbSubjects(next);
                        }}
                        className="px-2 py-1.5 rounded-lg border border-[#DFD5D7] bg-white font-bold text-[#7A182B]"
                      >
                        <option value="">—</option>
                        {IB_GRADES.map((g) => (
                          <option key={g} value={g}>{g}</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
                <div className="max-w-xs">
                  <label className="block font-bold text-[#7A182B] mb-1">TOK / EE Bonus</label>
                  <select
                    value={ibCore}
                    onChange={(e) => setIbCore(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-bold"
                  >
                    {IB_CORE_POINTS.map((pt) => (
                      <option key={pt} value={pt}>{pt}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {gradeSystem === 'AP (Advanced Placement)' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {['Biology', 'Chemistry', 'Physics', 'Calculus'].map((subj) => (
                  <div key={subj}>
                    <label className="block font-bold text-[#121214] mb-1">{subj}</label>
                    <select
                      value={apGrades[subj]}
                      onChange={(e) => setApGrades({ ...apGrades, [subj]: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                    >
                      <option value="">— Score —</option>
                      {AP_SCORES.map((sc) => (
                        <option key={sc} value={sc}>{sc}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {gradeSystem === 'IGCSE' && (
              <div>
                <label className="block font-bold text-[#121214] mb-1">IGCSE Results Summary</label>
                <input
                  type="text"
                  value={igcseSummary}
                  onChange={(e) => setIgcseSummary(e.target.value)}
                  placeholder="e.g., 7 A*s, 2 As"
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveGradeInline}
                className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                + Save Grade Record
              </button>
            </div>
          </>
        )}

        {academicRecords.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-stone-100">
            {academicRecords.map((rec) => (
              <div
                key={rec.id}
                className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7]"
              >
                <div>
                  <span className="font-extrabold text-[#121214]">{rec.system}</span> ·{' '}
                  <span className="font-bold text-[#7A182B]">{rec.overallScore}</span>
                  {rec.term && <span className="text-stone-500"> ({rec.term})</span>}
                  {rec.details && <span className="text-stone-600"> — {rec.details}</span>}
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onDeleteAcademicRecord(rec.id)}
                    className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Standardised Tests */}
      <div className="p-4 rounded-2xl bg-white border border-[#E5DCDE] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-extrabold text-sm text-[#121214]">
            2. Standardised Tests ({examResults.length} saved)
          </span>
          {canEdit && (
            <div className="flex flex-wrap gap-1.5">
              {(['IELTS', 'TBAT', 'CU-AAT', 'UCAT', 'AKAT'] as const).map((tName) => (
                <button
                  key={tName}
                  type="button"
                  onClick={() => setActiveTest(tName)}
                  className={`px-3 py-1 rounded-full font-bold transition cursor-pointer ${
                    activeTest === tName
                      ? 'bg-[#7A182B] text-white'
                      : 'bg-[#FAF8F8] border border-[#DFD5D7] text-stone-700'
                  }`}
                >
                  {tName}
                </button>
              ))}
            </div>
          )}
        </div>

        {canEdit && activeTest === 'IELTS' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
              {(['listening', 'reading', 'writing', 'speaking', 'overall'] as const).map((skill) => (
                <div key={skill}>
                  <label className="block font-bold text-[#121214] mb-1 capitalize">{skill}</label>
                  <input
                    type="text"
                    value={ieltsForm[skill]}
                    onChange={(e) => setIeltsForm({ ...ieltsForm, [skill]: e.target.value })}
                    placeholder="e.g., 7.5"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                  />
                </div>
              ))}
              <div>
                <label className="block font-bold text-[#121214] mb-1">Date Taken</label>
                <input
                  type="date"
                  value={ieltsForm.dateTaken}
                  onChange={(e) => setIeltsForm({ ...ieltsForm, dateTaken: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ieltsForm.officialObtained}
                    onChange={(e) => setIeltsForm({ ...ieltsForm, officialObtained: e.target.checked })}
                    className="rounded border-stone-300 text-[#7A182B]"
                  />
                  <span>Official report obtained</span>
                </label>
                <select
                  value={ieltsForm.testType}
                  onChange={(e) => setIeltsForm({ ...ieltsForm, testType: e.target.value })}
                  className="px-2.5 py-1.5 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                >
                  <option value="Academic">Academic</option>
                  <option value="UKVI (Academic)">UKVI (Academic)</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl bg-[#121214] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-rose-300" />
                  <span>
                    {uploadingExamFile ? 'Uploading...' : ieltsForm.reportName || 'Upload IELTS Report'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleExamReportUpload(e.target.files?.[0], ({ name, path }) =>
                        setIeltsForm((prev) => ({ ...prev, reportName: name, reportPath: path }))
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  disabled={uploadingExamFile}
                  onClick={handleSaveStandardisedTest}
                  className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
                >
                  + Add IELTS Score
                </button>
              </div>
            </div>
          </div>
        )}

        {canEdit && activeTest === 'TBAT' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {(['biology', 'chemistry', 'physics', 'overall'] as const).map((f) => (
                <div key={f}>
                  <label className="block font-bold text-[#121214] mb-1 capitalize">{f}</label>
                  <input
                    type="text"
                    value={tbatForm[f]}
                    onChange={(e) => setTbatForm({ ...tbatForm, [f]: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                  />
                </div>
              ))}
              <div>
                <label className="block font-bold text-[#121214] mb-1">Year</label>
                <select
                  value={tbatForm.yearTaken}
                  onChange={(e) => setTbatForm({ ...tbatForm, yearTaken: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                >
                  {EXAM_YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {['July', 'October'].map((rnd) => (
                  <label key={rnd} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tbatForm.rounds.includes(rnd)}
                      onChange={() => {
                        const cur = tbatForm.rounds;
                        setTbatForm({
                          ...tbatForm,
                          rounds: cur.includes(rnd) ? cur.filter((x) => x !== rnd) : [...cur, rnd],
                        });
                      }}
                      className="rounded border-stone-300 text-[#7A182B]"
                    />
                    <span>{rnd}</span>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl bg-[#121214] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-rose-300" />
                  <span>
                    {uploadingExamFile ? 'Uploading...' : tbatForm.reportName || 'Attach TBAT Report'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleExamReportUpload(e.target.files?.[0], ({ name, path }) =>
                        setTbatForm((prev) => ({ ...prev, reportName: name, reportPath: path }))
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  disabled={uploadingExamFile}
                  onClick={handleSaveStandardisedTest}
                  className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
                >
                  + Add TBAT Score
                </button>
              </div>
            </div>
          </div>
        )}

        {canEdit && activeTest === 'CU-AAT' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {(['math', 'verbal', 'overall'] as const).map((f) => (
                <div key={f}>
                  <label className="block font-bold text-[#121214] mb-1 capitalize">{f}</label>
                  <input
                    type="text"
                    value={cuaatForm[f]}
                    onChange={(e) => setCuaatForm({ ...cuaatForm, [f]: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                  />
                </div>
              ))}
              <div>
                <label className="block font-bold text-[#121214] mb-1">Year</label>
                <select
                  value={cuaatForm.yearTaken}
                  onChange={(e) => setCuaatForm({ ...cuaatForm, yearTaken: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                >
                  {EXAM_YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {['July', 'October'].map((rnd) => (
                  <label key={rnd} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={cuaatForm.rounds.includes(rnd)}
                      onChange={() => {
                        const cur = cuaatForm.rounds;
                        setCuaatForm({
                          ...cuaatForm,
                          rounds: cur.includes(rnd) ? cur.filter((x) => x !== rnd) : [...cur, rnd],
                        });
                      }}
                      className="rounded border-stone-300 text-[#7A182B]"
                    />
                    <span>{rnd}</span>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl bg-[#121214] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-rose-300" />
                  <span>
                    {uploadingExamFile ? 'Uploading...' : cuaatForm.reportName || 'Attach CU-AAT Report'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleExamReportUpload(e.target.files?.[0], ({ name, path }) =>
                        setCuaatForm((prev) => ({ ...prev, reportName: name, reportPath: path }))
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  disabled={uploadingExamFile}
                  onClick={handleSaveStandardisedTest}
                  className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
                >
                  + Add CU-AAT Score
                </button>
              </div>
            </div>
          </div>
        )}

        {canEdit && activeTest === 'UCAT' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              <div>
                <label className="block font-bold text-[#121214] mb-1">Verbal Reasoning</label>
                <input
                  type="text"
                  value={ucatForm.verbalReasoning}
                  onChange={(e) => setUcatForm({ ...ucatForm, verbalReasoning: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#121214] mb-1">Decision Making</label>
                <input
                  type="text"
                  value={ucatForm.decisionMaking}
                  onChange={(e) => setUcatForm({ ...ucatForm, decisionMaking: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#121214] mb-1">Quantitative Reasoning</label>
                <input
                  type="text"
                  value={ucatForm.quantitativeReasoning}
                  onChange={(e) => setUcatForm({ ...ucatForm, quantitativeReasoning: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#7A182B] mb-1">SJT Band</label>
                <select
                  value={ucatForm.sjtBand}
                  onChange={(e) => setUcatForm({ ...ucatForm, sjtBand: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-bold"
                >
                  {['Band 1', 'Band 2', 'Band 3', 'Band 4'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-[#121214] mb-1">Year</label>
                <select
                  value={ucatForm.yearTaken}
                  onChange={(e) => setUcatForm({ ...ucatForm, yearTaken: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                >
                  {EXAM_YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <label className="px-3 py-2 rounded-xl bg-[#121214] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-rose-300" />
                <span>
                  {uploadingExamFile ? 'Uploading...' : ucatForm.reportName || 'Attach UCAT Report'}
                </span>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleExamReportUpload(e.target.files?.[0], ({ name, path }) =>
                      setUcatForm((prev) => ({ ...prev, reportName: name, reportPath: path }))
                    )
                  }
                />
              </label>
              <button
                type="button"
                disabled={uploadingExamFile}
                onClick={handleSaveStandardisedTest}
                className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                + Add UCAT Score
              </button>
            </div>
          </div>
        )}

        {canEdit && activeTest === 'AKAT' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block font-bold text-[#121214] mb-1">General Aptitude</label>
                <input
                  type="text"
                  value={akatForm.generalAptitude}
                  onChange={(e) => setAkatForm({ ...akatForm, generalAptitude: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#121214] mb-1">Academic Aptitude</label>
                <input
                  type="text"
                  value={akatForm.academicAptitude}
                  onChange={(e) => setAkatForm({ ...akatForm, academicAptitude: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#7A182B] mb-1">Overall</label>
                <input
                  type="text"
                  value={akatForm.overall}
                  onChange={(e) => setAkatForm({ ...akatForm, overall: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-[#121214] mb-1">Year</label>
                <select
                  value={akatForm.yearTaken}
                  onChange={(e) => setAkatForm({ ...akatForm, yearTaken: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                >
                  {EXAM_YEARS.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                {['May', 'August', 'November'].map((rnd) => (
                  <label key={rnd} className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={akatForm.rounds.includes(rnd)}
                      onChange={() => {
                        const cur = akatForm.rounds;
                        setAkatForm({
                          ...akatForm,
                          rounds: cur.includes(rnd) ? cur.filter((x) => x !== rnd) : [...cur, rnd],
                        });
                      }}
                      className="rounded border-stone-300 text-[#7A182B]"
                    />
                    <span>{rnd}</span>
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <label className="px-3 py-2 rounded-xl bg-[#121214] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-rose-300" />
                  <span>
                    {uploadingExamFile ? 'Uploading...' : akatForm.reportName || 'Attach AKAT Report'}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleExamReportUpload(e.target.files?.[0], ({ name, path }) =>
                        setAkatForm((prev) => ({ ...prev, reportName: name, reportPath: path }))
                      )
                    }
                  />
                </label>
                <button
                  type="button"
                  disabled={uploadingExamFile}
                  onClick={handleSaveStandardisedTest}
                  className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
                >
                  + Add AKAT Score
                </button>
              </div>
            </div>
          </div>
        )}

        {examResults.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-stone-100">
            {examResults.map((ex) => (
              <div
                key={ex.id}
                className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7]"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span>
                    <span className="font-extrabold text-[#121214]">{ex.exam}</span> ·{' '}
                    <span className="font-bold text-[#7A182B]">{ex.overall}</span>
                    {ex.yearTaken && <span className="text-stone-500"> · {ex.yearTaken}</span>}
                    {ex.dateTaken && (
                      <span className="text-stone-500"> · {formatDateDisplay(ex.dateTaken)}</span>
                    )}
                  </span>
                  <StoredFileLink
                    fileName={ex.reportName}
                    filePath={ex.reportPath}
                    fallbackUrl={ex.reportUrl}
                  />
                </div>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => onDeleteExamRecord(ex.id)}
                    className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 3. Target Selections (Plan A / Plan B / Plan C) */}
      <div className="space-y-2">
        <div className="font-extrabold text-sm text-[#121214]">
          3. Target Selections (Plan A · Plan B · Plan C)
        </div>
        <PlanABCSection
          portfolio1={portfolio1}
          onChangePortfolio1={onChangePortfolio1}
          portfolio2={portfolio2}
          onChangePortfolio2={onChangePortfolio2}
          portfolio3={portfolio3}
          onChangePortfolio3={onChangePortfolio3}
          portfolio4={portfolio4}
          onChangePortfolio4={onChangePortfolio4}
          portfolio5={portfolio5}
          onChangePortfolio5={onChangePortfolio5}
          portfolio6={portfolio6}
          onChangePortfolio6={onChangePortfolio6}
          portfolio7={portfolio7}
          onChangePortfolio7={onChangePortfolio7}
          portfolio8={portfolio8}
          onChangePortfolio8={onChangePortfolio8}
          portfolio9={portfolio9}
          onChangePortfolio9={onChangePortfolio9}
          portfolio10={portfolio10}
          onChangePortfolio10={onChangePortfolio10}
          planC={planC}
          onChangePlanC={onChangePlanC}
          disabled={!canEdit}
        />
      </div>

      {/* 4. Portfolio Activities */}
      <div className="rounded-2xl border border-blue-950/30 bg-blue-50/40 overflow-hidden">
        <div className="bg-blue-950 text-white px-4 py-2.5 flex items-center justify-between">
          <span className="font-extrabold text-sm">
            4. Portfolio Activities ({activities.length} logged)
          </span>
          <span className="text-[11px] text-blue-200 font-semibold">Portfolio Activity Tracker</span>
        </div>
        <div className="p-4 space-y-3">
          {canEdit && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Activity Title *</label>
                  <input
                    type="text"
                    value={actTitle}
                    onChange={(e) => setActTitle(e.target.value)}
                    placeholder="Enter activity title..."
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Host Organisation</label>
                  <input
                    type="text"
                    value={actHost}
                    onChange={(e) => setActHost(e.target.value)}
                    placeholder="Enter host organisation..."
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Domain</label>
                  <select
                    value={actDomain}
                    onChange={(e) => {
                      const d = e.target.value;
                      setActDomain(d);
                      setActCategory((ACTIVITY_TYPES_BY_DOMAIN[d] || [])[0] || '');
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                  >
                    {ACTIVITY_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Category</label>
                  <select
                    value={actCategory}
                    onChange={(e) => setActCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                  >
                    {(ACTIVITY_TYPES_BY_DOMAIN[actDomain] || []).map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {actCategory === 'Others (Please specify)' && (
                <div>
                  <label className="block font-bold text-[#7A182B] mb-1">Specify Other Category</label>
                  <input
                    type="text"
                    value={actCustomCategory}
                    onChange={(e) => setActCustomCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
              )}

              {(actDomain === 'Academic' || actDomain === 'Research & Innovation') && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block font-bold text-[#121214] mb-1">Level</label>
                    <select
                      value={actLevel}
                      onChange={(e) => setActLevel(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                    >
                      {ACTIVITY_LEVEL_OPTIONS.map((lv) => (
                        <option key={lv} value={lv}>{lv}</option>
                      ))}
                    </select>
                  </div>
                  {actDomain === 'Research & Innovation' && (
                    <div>
                      <label className="block font-bold text-[#121214] mb-1">
                        Competition / Conference Outcome
                      </label>
                      <select
                        value={actConferenceOutcome}
                        onChange={(e) => setActConferenceOutcome(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                      >
                        {RESEARCH_CONFERENCE_OUTCOME_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Date Range</label>
                  <input
                    type="text"
                    value={actDateRange}
                    onChange={(e) => setActDateRange(e.target.value)}
                    placeholder="Jul - Aug 2026"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Hours</label>
                  <input
                    type="number"
                    min="0"
                    value={actHours}
                    onChange={(e) => setActHours(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Cost Involved</label>
                  <select
                    value={actCost}
                    onChange={(e) => setActCost(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Evidence Link</label>
                  <input
                    type="url"
                    value={actDriveLink}
                    onChange={(e) => setActDriveLink(e.target.value)}
                    placeholder="https://drive.google.com/..."
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#121214] mb-1">Outcome / Details</label>
                <input
                  type="text"
                  value={actOutcome}
                  onChange={(e) => setActOutcome(e.target.value)}
                  placeholder="e.g., 2nd Prize, Full Attendance, Completed Training..."
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white inline-flex items-center gap-1.5 cursor-pointer font-semibold">
                  <Plus className="w-3.5 h-3.5 text-blue-950" />
                  <span>{uploadingActPhoto ? 'Uploading...' : actPhotoName || 'Add Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleActivityPhotoUpload(e.target.files?.[0])}
                  />
                </label>

                <button
                  type="button"
                  disabled={uploadingActPhoto}
                  onClick={handleAddInlineActivity}
                  className="bg-blue-950 hover:bg-blue-900 text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
                >
                  + Add Portfolio Activity
                </button>
              </div>
            </>
          )}

          {activities.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-blue-950/15">
              {activities.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white border border-blue-950/15"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span>
                      <span className="font-extrabold text-blue-950">[{a.category}]</span>{' '}
                      <span className="font-bold text-[#121214]">{a.title}</span>
                      {a.hostOrganisation && (
                        <span className="text-stone-600"> · Host: {a.hostOrganisation}</span>
                      )}
                      {a.hours > 0 && <span className="text-stone-500"> · {a.hours} hrs</span>}
                      {a.hasCost && <span className="text-stone-500"> · Cost: {a.hasCost}</span>}
                    </span>
                    <StoredFileLink
                      fileName={a.photoName}
                      filePath={a.photoPath}
                      fallbackUrl={a.photoUrl}
                      label={a.photoName ? `Photo: ${a.photoName}` : undefined}
                    />
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => onDeleteActivity(a.id)}
                      className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 5. Consultation Notes (Admin writes, Students/Parents read-only) */}
      <div className="rounded-2xl border border-[#7A182B]/30 bg-white overflow-hidden">
        <div className="bg-[#7A182B] text-white px-4 py-2.5 flex items-center justify-between">
          <span className="font-extrabold text-sm">
            5. Consultation Notes ({consultNotes.length} logged)
          </span>
          <span className="text-[11px] text-rose-100 font-semibold">Programme B Advising Log</span>
        </div>

        <div className="p-4 space-y-2.5">
          {consultNotes.length === 0 ? (
            <div className="text-stone-400 italic py-2">
              {isAdmin
                ? 'No consultation notes logged yet. Use "+ Consult" to record an advising session for Programme B.'
                : 'No Programme B consultation notes recorded yet.'}
            </div>
          ) : (
            consultNotes.map((note) => (
              <div
                key={note.id}
                className="p-3 rounded-xl bg-[#FAF8F8] border border-[#E5DCDE] flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-extrabold text-[#121214]">
                      {note.topic || 'Consultation Session'}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FDF2F4] text-[#7A182B] font-bold text-[10px]">
                      {formatDateDisplay(note.date)}
                    </span>
                  </div>
                  {note.summary && <div className="text-stone-700 leading-relaxed">{note.summary}</div>}
                  {note.nextSteps && (
                    <div className="text-[#7A182B] font-semibold">Next Steps: {note.nextSteps}</div>
                  )}
                </div>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => onDeleteConsultNote(note.id)}
                    className="text-stone-400 hover:text-[#7A182B] cursor-pointer shrink-0"
                    title="Delete consultation note"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
