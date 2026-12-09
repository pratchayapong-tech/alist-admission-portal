import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  ChevronLeft,
  ExternalLink,
  GraduationCap,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import {
  ACTIVITY_CATEGORIES,
  AVATAR_EMOJIS,
  DEFAULT_ADMISSION_OUTCOMES,
  PROGRESS_STATUS_OPTIONS,
  TCAS_CYCLES,
} from '../../lib/constants';
import { AdmissionOutcomes, StudentRecord } from '../../types';
import { formatDateDisplay, isOverdue } from '../../utils/dates';
import {
  calculateStudentProgressPct,
  getExamRecordsByType,
  getLatestExamScore,
  getProgressBarColorClass,
  getStudentFullName,
} from '../../utils/progress';
import { MultiSelectTargetDropdown } from '../common/MultiSelectTargetDropdown';
import { StoredFileLink } from '../common/StoredFileViewer';
import { TargetComboInput } from '../common/TargetComboInput';
import { PlanABCSection } from '../programmes/PlanABCSection';
import { ProgrammeEnrolledSelector } from '../programmes/ProgrammeEnrolledSelector';

interface StudentDetailViewProps {
  student: StudentRecord;
  isAdmin: boolean;
  canEditPortfolio: boolean;
  subTab: string;
  setSubTab: (tab: string) => void;
  onBack: () => void;
  onSoftDelete: () => void;
  onUpdateStudent: (patch: Partial<StudentRecord>) => Promise<void> | void;
  onOpenConsultModal: () => void;
  onOpenAddActivityModal: () => void;
  onOpenAddAcademicModal: () => void;
  onOpenAddExamModal: (examType?: string) => void;
  onOpenPdfPreview: () => void;
  triggerToast: (msg: string) => void;
}

export function StudentDetailView({
  student,
  isAdmin,
  canEditPortfolio,
  subTab,
  setSubTab,
  onBack,
  onSoftDelete,
  onUpdateStudent,
  onOpenConsultModal,
  onOpenAddActivityModal,
  onOpenAddAcademicModal,
  onOpenAddExamModal,
  onOpenPdfPreview,
  triggerToast,
}: StudentDetailViewProps) {
  const [selectedExamFilter, setSelectedExamFilter] = useState('ALL');
  const [editingInfo, setEditingInfo] = useState(false);

  // Admin Info Edit local fields
  const [editFirstName, setEditFirstName] = useState(student.firstName);
  const [editFamilyName, setEditFamilyName] = useState(student.familyName);
  const [editNickname, setEditNickname] = useState(student.nickname);
  const [editSchool, setEditSchool] = useState(student.school);
  const [editCycle, setEditCycle] = useState(student.cycle);
  const [editAvatar, setEditAvatar] = useState(student.avatar);
  const [editNextApptDate, setEditNextApptDate] = useState(student.nextApptDate);
  const [editNextApptTime, setEditNextApptTime] = useState(student.nextApptTime);
  const [editExited, setEditExited] = useState(Boolean(student.exited));

  const outcomes: AdmissionOutcomes = {
    ...DEFAULT_ADMISSION_OUTCOMES,
    ...(student.admissionOutcomes || {}),
  };

  const progressPct = calculateStudentProgressPct(student);

  const completenessChecks = [
    Boolean(student.firstName && student.familyName && student.school),
    (student.programmesEnrolled?.length || 0) > 0,
    Boolean(
      student.portfolio1 ||
        student.portfolio2 ||
        student.portfolio3 ||
        student.portfolio4 ||
        student.portfolio5
    ),
    (student.academicRecords?.length || 0) > 0,
    (student.examResults?.length || 0) > 0,
    (student.activities?.length || 0) > 0 || student.activitiesNA,
    (student.consults?.length || 0) > 0,
  ];
  const completedCount = completenessChecks.filter(Boolean).length;

  const latestAcademic = student.academicRecords?.[0];
  const ieltsScores = getExamRecordsByType(student, 'IELTS');
  const latestIelts = ieltsScores[0];
  const bestIelts =
    ieltsScores.length > 0
      ? ieltsScores.reduce(
          (max, cur) => (parseFloat(cur.overall) > parseFloat(max.overall) ? cur : max),
          ieltsScores[0]
        )
      : null;

  const totalActivityHours = (student.activities || []).reduce(
    (acc, a) => acc + (Number(a.hours) || 0),
    0
  );
  const naDomainsMap = student.activityDomainNA || {};
  const applicableDomainList = ACTIVITY_CATEGORIES.filter((c) => !naDomainsMap[c.id]);
  const coveredApplicableCount = applicableDomainList.filter((c) =>
    (student.activities || []).some((a) => a.category === c.id)
  ).length;
  const activityCoveragePct =
    student.activitiesNA || applicableDomainList.length === 0
      ? 0
      : Math.round((coveredApplicableCount / applicableDomainList.length) * 100);

  const progressRows = [
    {
      key: 'academics',
      label: 'Academic Records',
      latestScore: latestAcademic
        ? `${latestAcademic.overallScore} (${latestAcademic.system.split(' ')[0]})`
        : '—',
    },
    {
      key: 'IELTS',
      label: 'IELTS',
      latestScore: latestIelts
        ? `${latestIelts.overall} (${latestIelts.testType || 'Academic'})`
        : '—',
    },
    {
      key: 'TBAT',
      label: 'TBAT',
      latestScore: getLatestExamScore(student, 'TBAT')
        ? `${getLatestExamScore(student, 'TBAT')!.overall} (${getLatestExamScore(student, 'TBAT')!.yearTaken || ''})`
        : '—',
    },
    {
      key: 'CU-AAT',
      label: 'CU-AAT',
      latestScore: getLatestExamScore(student, 'CU-AAT')
        ? `${getLatestExamScore(student, 'CU-AAT')!.overall} (${getLatestExamScore(student, 'CU-AAT')!.yearTaken || ''})`
        : '—',
    },
    {
      key: 'AKAT',
      label: 'AKAT',
      latestScore: getLatestExamScore(student, 'AKAT')
        ? `${getLatestExamScore(student, 'AKAT')!.overall} (${getLatestExamScore(student, 'AKAT')!.yearTaken || ''})`
        : '—',
    },
    {
      key: 'UCAT',
      label: 'UCAT',
      latestScore: getLatestExamScore(student, 'UCAT')?.overall || '—',
    },
  ];

  const displayedExams = useMemo(() => {
    const all = student.examResults || [];
    if (selectedExamFilter === 'ALL') return all;
    return all.filter((e) => e.exam === selectedExamFilter);
  }, [student.examResults, selectedExamFilter]);

  const updateOutcomes = (patch: Partial<AdmissionOutcomes>) => {
    if (!isAdmin) return;
    const nextOutcomes: AdmissionOutcomes = {
      ...outcomes,
      ...patch,
    };
    let derivedStage: StudentRecord['admissionStage'] = student.admissionStage || 'none';
    if (nextOutcomes.finalSelection?.trim()) {
      derivedStage = 'confirmed';
    } else if ((nextOutcomes.offersGiven || []).length > 0) {
      derivedStage = 'accepted';
    } else if ((nextOutcomes.interviewOffers || []).length > 0) {
      derivedStage = 'interviewed';
    } else if ((nextOutcomes.submittedPortfolios || []).length > 0) {
      derivedStage = 'applied';
    } else {
      derivedStage = 'none';
    }

    onUpdateStudent({
      admissionOutcomes: nextOutcomes,
      admissionStage: derivedStage,
    });
  };

  const handleSaveBasicInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditOwnData) return;
    if (isAdmin) {
      onUpdateStudent({
        firstName: editFirstName.trim(),
        familyName: editFamilyName.trim(),
        nickname: editNickname.trim() || editFirstName.trim(),
        school: editSchool.trim(),
        cycle: editCycle,
        avatar: editAvatar,
        nextApptDate: editNextApptDate,
        nextApptTime: editNextApptTime,
        exited: editExited,
      });
    } else {
      onUpdateStudent({
        firstName: editFirstName.trim(),
        familyName: editFamilyName.trim(),
        nickname: editNickname.trim() || editFirstName.trim(),
        school: editSchool.trim(),
        cycle: editCycle,
        avatar: editAvatar,
      });
    }
    setEditingInfo(false);
    triggerToast('Profile information updated');
  };

  const openEditInfo = () => {
    setEditFirstName(student.firstName);
    setEditFamilyName(student.familyName);
    setEditNickname(student.nickname);
    setEditSchool(student.school);
    setEditCycle(student.cycle);
    setEditAvatar(student.avatar);
    setEditNextApptDate(student.nextApptDate);
    setEditNextApptTime(student.nextApptTime);
    setEditExited(Boolean(student.exited));
    setEditingInfo(true);
  };

  const canEditOwnData = isAdmin || canEditPortfolio;

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {isAdmin ? (
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-[#7A182B] transition cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Students Overview</span>
          </button>
        ) : (
          <div className="text-xs font-semibold text-stone-500">
            Scoped Portal Access · Viewing {student.nickname} ({getStudentFullName(student)})
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenPdfPreview}
            className="px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white hover:bg-[#FAF8F8] text-xs font-semibold text-[#121214] flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#7A182B]" />
            <span>Generate Monthly Progress (PDF)</span>
          </button>
          {isAdmin && (
            <button
              onClick={onOpenConsultModal}
              className="px-4 py-2 rounded-xl bg-[#7A182B] hover:bg-[#5E1120] text-white text-xs font-semibold shadow-sm cursor-pointer"
            >
              + Consult
            </button>
          )}
          {isAdmin && (
            <button
              onClick={onSoftDelete}
              className="px-3.5 py-2 rounded-xl border border-[#F3C6CF] bg-[#FDF2F4] hover:bg-[#7A182B] text-[#7A182B] hover:text-white text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Profile (30-Day Bin)</span>
            </button>
          )}
        </div>
      </div>

      {/* Student Profile Header Card */}
      <div className="bg-white rounded-3xl border border-[#E5DCDE] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#FDF2F4] border border-[#7A182B]/20 flex items-center justify-center text-3xl shrink-0">
              {student.avatar}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-[#121214]">{student.nickname}</h1>
                <span className="px-2.5 py-0.5 rounded-full bg-[#121214] text-white text-xs font-bold">
                  {student.cycle}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F8] border border-[#E5DCDE] text-xs font-bold text-[#7A182B]">
                  Readiness {progressPct}%
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[11px] font-semibold">
                  Profile {completedCount}/7
                </span>
                {outcomes.isAllDone && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-900 text-emerald-100 text-[11px] font-bold">
                    ✓ All Done
                  </span>
                )}
              </div>

              <div className="text-xs text-stone-600 flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[#121214]">{getStudentFullName(student)}</span>
                <span>·</span>
                <span>ID {student.id}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-stone-400" />
                  {student.school}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {(student.programmesEnrolled || []).map((p) => (
                  <span
                    key={p}
                    className="px-2.5 py-0.5 rounded-full bg-[#FDF2F4] border border-[#F3C6CF] text-[#7A182B] text-[11px] font-bold"
                  >
                    {p}
                  </span>
                ))}
                {student.nextApptDate && (
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      isOverdue(student.nextApptDate)
                        ? 'bg-[#FDF2F4] text-[#7A182B]'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    <Calendar className="w-3 h-3" />
                    Next Appt: {formatDateDisplay(student.nextApptDate)}{' '}
                    {student.nextApptTime ? `(${student.nextApptTime})` : ''}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Care Status (Admin-only) & Edit Info (Admin or Student Editor) */}
          {(isAdmin || canEditOwnData) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {isAdmin && (
                <select
                  value={student.status || 'on_plan'}
                  onChange={(e) => {
                    onUpdateStudent({
                      status: e.target.value as StudentRecord['status'],
                    });
                    triggerToast('Care status updated');
                  }}
                  className="px-3 py-2 rounded-xl border border-[#DFD5D7] bg-[#FAF8F8] font-bold text-[#121214]"
                >
                  <option value="on_plan">⚫ On Plan</option>
                  <option value="concern">🟡 Watchlist / Concern</option>
                  <option value="urgent">🔴 Urgent Care</option>
                </select>
              )}

              <button
                type="button"
                onClick={() => (editingInfo ? setEditingInfo(false) : openEditInfo())}
                className="px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white hover:bg-[#FAF8F8] font-bold text-[#121214] cursor-pointer"
              >
                {editingInfo ? 'Close Edit Info' : isAdmin ? 'Edit Info' : 'Edit My Info'}
              </button>
            </div>
          )}
        </div>

        {/* Overall Readiness Progress Bar */}
        <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
          <div
            className={`h-full ${getProgressBarColorClass(progressPct)} rounded-full transition-all`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Inline Edit Basic Info Form (Admin sees all fields; Student Editor sees own profile fields only) */}
        {canEditOwnData && editingInfo && (
          <form
            onSubmit={handleSaveBasicInfo}
            className="p-4 rounded-2xl bg-[#FAF8F8] border border-[#E5DCDE] space-y-3 text-xs"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-[#121214] mr-1">Avatar:</span>
              {AVATAR_EMOJIS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setEditAvatar(em)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border cursor-pointer ${
                    editAvatar === em ? 'bg-[#FDF2F4] border-[#7A182B]' : 'bg-white border-stone-200'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-bold mb-1">First Name</label>
                <input
                  required
                  type="text"
                  value={editFirstName}
                  onChange={(e) => setEditFirstName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Family Name</label>
                <input
                  required
                  type="text"
                  value={editFamilyName}
                  onChange={(e) => setEditFamilyName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Nickname</label>
                <input
                  type="text"
                  value={editNickname}
                  onChange={(e) => setEditNickname(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-bold mb-1">School</label>
                <input
                  type="text"
                  value={editSchool}
                  onChange={(e) => setEditSchool(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">TCAS Cycle</label>
                <select
                  value={editCycle}
                  onChange={(e) => setEditCycle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                >
                  {TCAS_CYCLES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              {isAdmin && (
                <div className="flex items-end">
                  <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white w-full cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={editExited}
                      onChange={(e) => setEditExited(e.target.checked)}
                      className="rounded border-stone-300 text-[#7A182B]"
                    />
                    <span>Exited / Inactive</span>
                  </label>
                </div>
              )}
            </div>

            {isAdmin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Next Appointment Date</label>
                  <input
                    type="date"
                    value={editNextApptDate}
                    onChange={(e) => setEditNextApptDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Next Appointment Time</label>
                  <input
                    type="text"
                    value={editNextApptTime}
                    onChange={(e) => setEditNextApptTime(e.target.value)}
                    placeholder="e.g., 16:00 - 17:30"
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingInfo(false)}
                className="px-4 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#7A182B] text-white font-bold cursor-pointer"
              >
                Save Info
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Profile Sub-Tabs */}
      <div className="flex overflow-x-auto gap-1.5 bg-[#F4EFEF] p-1.5 rounded-2xl border border-[#E5DCDE] text-xs">
        {[
          { id: 'progress', label: 'Overview & Progress' },
          { id: 'programmes', label: 'Programmes (A / B / C)' },
          { id: 'academics', label: `Academics & Exams (${(student.academicRecords?.length || 0) + (student.examResults?.length || 0)})` },
          { id: 'activities', label: `Portfolio Activities (${student.activities?.length || 0})` },
          { id: 'consults', label: `Consultation Logs (${student.consults?.length || 0})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSubTab(tab.id)}
            className={`px-4 py-2 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
              subTab === tab.id
                ? 'bg-[#121214] text-white shadow-2xs'
                : 'text-stone-600 hover:text-[#121214]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* SUB-TAB 1: OVERVIEW & PROGRESS */}
      {subTab === 'progress' && (
        <div className="space-y-5 text-xs">
          {/* Readiness Matrix */}
          <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-extrabold text-base text-[#121214]">
                  Academic & Exam Readiness Tracker
                </h2>
                <p className="text-stone-500">
                  {bestIelts ? `Best IELTS: ${bestIelts.overall}` : 'No IELTS score recorded yet'} ·{' '}
                  {totalActivityHours} total portfolio activity hours
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#FDF2F4] border border-[#F3C6CF] font-extrabold text-[#7A182B]">
                Overall Readiness: {progressPct}%
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="py-2 px-3">Component</th>
                    <th className="py-2 px-3">Latest Recorded Score</th>
                    <th className="py-2 px-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {progressRows.map((row) => {
                    const currentVal = student.progressStatus?.[row.key] || '';
                    const opt = PROGRESS_STATUS_OPTIONS.find((o) => o.value === currentVal);
                    return (
                      <tr key={row.key}>
                        <td className="py-2.5 px-3 font-bold text-[#121214]">{row.label}</td>
                        <td className="py-2.5 px-3 font-semibold text-[#7A182B]">{row.latestScore}</td>
                        <td className="py-2.5 px-3">
                          {isAdmin ? (
                            <select
                              value={currentVal}
                              onChange={(e) =>
                                onUpdateStudent({
                                  progressStatus: {
                                    ...(student.progressStatus || {}),
                                    [row.key]: e.target.value,
                                  },
                                })
                              }
                              className="px-3 py-1.5 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                            >
                              {PROGRESS_STATUS_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                              ))}
                            </select>
                          ) : (
                            <span className="inline-flex items-center gap-2 font-semibold text-stone-700">
                              <span className={`w-2.5 h-2.5 rounded-full ${opt?.color || 'bg-stone-200'}`} />
                              <span>{opt?.label || 'Not Set'}</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Activity Coverage Bar */}
            <div className="p-3.5 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-[#121214]">
                  Portfolio Activity Domain Coverage: {coveredApplicableCount}/{applicableDomainList.length} domains ({activityCoveragePct}%)
                </span>
                {isAdmin && (
                  <label className="inline-flex items-center gap-1.5 font-semibold text-stone-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(student.activitiesNA)}
                      onChange={(e) => onUpdateStudent({ activitiesNA: e.target.checked })}
                      className="rounded border-stone-300 text-[#7A182B]"
                    />
                    <span>Mark Activities N/A</span>
                  </label>
                )}
              </div>
              <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getProgressBarColorClass(activityCoveragePct)} rounded-full`}
                  style={{ width: `${activityCoveragePct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Plan A / B / C Target Selections */}
          <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-base text-[#121214]">
                Target Plans (Plan A · Plan B · Plan C)
              </h2>
              {!canEditOwnData && (
                <span className="text-[11px] font-semibold text-stone-400">Read-Only</span>
              )}
            </div>
            <PlanABCSection
              portfolio1={student.portfolio1}
              onChangePortfolio1={(v) => onUpdateStudent({ portfolio1: v })}
              portfolio2={student.portfolio2}
              onChangePortfolio2={(v) => onUpdateStudent({ portfolio2: v })}
              portfolio3={student.portfolio3}
              onChangePortfolio3={(v) => onUpdateStudent({ portfolio3: v })}
              portfolio4={student.portfolio4}
              onChangePortfolio4={(v) => onUpdateStudent({ portfolio4: v })}
              portfolio5={student.portfolio5}
              onChangePortfolio5={(v) => onUpdateStudent({ portfolio5: v })}
              portfolio6={student.portfolio6}
              onChangePortfolio6={(v) => onUpdateStudent({ portfolio6: v })}
              portfolio7={student.portfolio7}
              onChangePortfolio7={(v) => onUpdateStudent({ portfolio7: v })}
              portfolio8={student.portfolio8}
              onChangePortfolio8={(v) => onUpdateStudent({ portfolio8: v })}
              portfolio9={student.portfolio9}
              onChangePortfolio9={(v) => onUpdateStudent({ portfolio9: v })}
              portfolio10={student.portfolio10}
              onChangePortfolio10={(v) => onUpdateStudent({ portfolio10: v })}
              planC={student.planC}
              onChangePlanC={(v) => onUpdateStudent({ planC: v })}
              disabled={!canEditOwnData}
            />
          </div>

          {/* Applications & Admission Outcomes (Admin edits, Students/Parents read-only) */}
          <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-extrabold text-base text-[#121214]">
                  Applications & Admission Outcomes
                </h2>
                <p className="text-stone-500">
                  {isAdmin
                    ? 'Track submitted portfolios, interview invitations, offers given, and final confirmed seat'
                    : 'Updated by your advisor as application results are confirmed'}
                </p>
              </div>
              {isAdmin ? (
                <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF8F8] border border-[#E5DCDE] font-bold text-[#121214] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(outcomes.isAllDone)}
                    onChange={(e) => updateOutcomes({ isAllDone: e.target.checked })}
                    className="rounded border-stone-300 text-[#7A182B]"
                  />
                  <span>All Done</span>
                </label>
              ) : outcomes.isAllDone ? (
                <span className="px-3 py-1 rounded-full bg-[#121214] text-white font-bold">
                  ✓ All Done
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="font-bold text-[#121214] mb-1.5">Submitted Portfolios</div>
                <MultiSelectTargetDropdown
                  selected={outcomes.submittedPortfolios}
                  onChange={(list) => updateOutcomes({ submittedPortfolios: list })}
                  placeholder="Select submitted faculties..."
                  disabled={!isAdmin}
                />
              </div>
              <div>
                <div className="font-bold text-[#121214] mb-1.5">Interview Offers</div>
                <MultiSelectTargetDropdown
                  selected={outcomes.interviewOffers}
                  onChange={(list) => updateOutcomes({ interviewOffers: list })}
                  placeholder="Select interview offers..."
                  disabled={!isAdmin}
                />
              </div>
              <div>
                <div className="font-bold text-[#7A182B] mb-1.5">Offers Given</div>
                <MultiSelectTargetDropdown
                  selected={outcomes.offersGiven}
                  onChange={(list) => updateOutcomes({ offersGiven: list })}
                  placeholder="Select offers given..."
                  accent="burgundy"
                  disabled={!isAdmin}
                />
              </div>
            </div>

            <div className="max-w-md">
              <TargetComboInput
                label="Final Selection (Confirmed Seat)"
                value={outcomes.finalSelection}
                onChange={(v) => updateOutcomes({ finalSelection: v })}
                placeholder="Select or type confirmed seat..."
                disabled={!isAdmin}
              />
            </div>
          </div>

          {/* Admin-Only Private Advisor Notes (Completely hidden from Students & Parents) */}
          {isAdmin && (
            <div className="bg-white rounded-2xl border border-[#7A182B]/30 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-base text-[#121214]">
                  Private Advisor Notes
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FDF2F4] text-[#7A182B] text-[11px] font-bold">
                  Admin-Only (Hidden from Students & Parents)
                </span>
              </div>
              <textarea
                rows={3}
                defaultValue={student.notes || ''}
                onBlur={(e) => {
                  if (e.target.value !== (student.notes || '')) {
                    onUpdateStudent({ notes: e.target.value });
                    triggerToast('Private advisor notes saved');
                  }
                }}
                placeholder="Write private strategy notes, family context, or follow-up reminders..."
                className="w-full rounded-xl border border-[#DFD5D7] bg-[#FAF8F8] p-3 focus:bg-white focus:border-[#7A182B] focus:outline-none"
              />
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: PROGRAMMES (A / B / C) */}
      {subTab === 'programmes' && (
        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs">
          <ProgrammeEnrolledSelector
            studentId={student.id}
            isAdmin={isAdmin}
            canEditPortfolio={canEditPortfolio}
            selectedProgrammes={student.programmesEnrolled || []}
            onChange={(nextProgs) => onUpdateStudent({ programmesEnrolled: nextProgs })}
            programmeADetails={student.programmeADetails}
            onChangeProgrammeADetails={(nextVal) => {
              const resolved =
                typeof nextVal === 'function' ? nextVal(student.programmeADetails) : nextVal;
              onUpdateStudent({ programmeADetails: resolved });
            }}
            programmeCDetails={student.programmeCDetails}
            onChangeProgrammeCDetails={(nextVal) =>
              onUpdateStudent({ programmeCDetails: nextVal })
            }
            programmeBProps={{
              academicRecords: student.academicRecords || [],
              onAddAcademicRecord: (rec) =>
                onUpdateStudent({
                  academicRecords: [rec, ...(student.academicRecords || [])],
                }),
              onDeleteAcademicRecord: (id) =>
                onUpdateStudent({
                  academicRecords: (student.academicRecords || []).filter((r) => r.id !== id),
                }),
              examResults: student.examResults || [],
              onAddExamRecord: (ex) =>
                onUpdateStudent({
                  examResults: [ex, ...(student.examResults || [])],
                }),
              onDeleteExamRecord: (id) =>
                onUpdateStudent({
                  examResults: (student.examResults || []).filter((e) => e.id !== id),
                }),
              activities: student.activities || [],
              onAddActivity: (act) =>
                onUpdateStudent({
                  activities: [act, ...(student.activities || [])],
                }),
              onDeleteActivity: (id) =>
                onUpdateStudent({
                  activities: (student.activities || []).filter((a) => a.id !== id),
                }),
              portfolio1: student.portfolio1,
              onChangePortfolio1: (v) => onUpdateStudent({ portfolio1: v }),
              portfolio2: student.portfolio2,
              onChangePortfolio2: (v) => onUpdateStudent({ portfolio2: v }),
              portfolio3: student.portfolio3,
              onChangePortfolio3: (v) => onUpdateStudent({ portfolio3: v }),
              portfolio4: student.portfolio4,
              onChangePortfolio4: (v) => onUpdateStudent({ portfolio4: v }),
              portfolio5: student.portfolio5,
              onChangePortfolio5: (v) => onUpdateStudent({ portfolio5: v }),
              portfolio6: student.portfolio6,
              onChangePortfolio6: (v) => onUpdateStudent({ portfolio6: v }),
              portfolio7: student.portfolio7,
              onChangePortfolio7: (v) => onUpdateStudent({ portfolio7: v }),
              portfolio8: student.portfolio8,
              onChangePortfolio8: (v) => onUpdateStudent({ portfolio8: v }),
              portfolio9: student.portfolio9,
              onChangePortfolio9: (v) => onUpdateStudent({ portfolio9: v }),
              portfolio10: student.portfolio10,
              onChangePortfolio10: (v) => onUpdateStudent({ portfolio10: v }),
              planC: student.planC,
              onChangePlanC: (v) => onUpdateStudent({ planC: v }),
              consultNotes: (student.consults || []).filter(
                (c) => !c.programme || c.programme === 'Programme B'
              ),
              onDeleteConsultNote: (id) =>
                onUpdateStudent({
                  consults: (student.consults || []).filter((c) => c.id !== id),
                }),
            }}
          />
        </div>
      )}

      {/* SUB-TAB 3: ACADEMICS & EXAMS */}
      {subTab === 'academics' && (
        <div className="space-y-5 text-xs">
          {/* School Grades */}
          <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#7A182B]" />
                <h2 className="font-extrabold text-base text-[#121214]">
                  Academic Records ({student.academicRecords?.length || 0})
                </h2>
              </div>
              {canEditOwnData && (
                <button
                  type="button"
                  onClick={onOpenAddAcademicModal}
                  className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Academic Record</span>
                </button>
              )}
            </div>

            {(student.academicRecords || []).length === 0 ? (
              <div className="text-stone-400 py-6 text-center">No academic records added yet.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {student.academicRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-2xl bg-[#FAF8F8] border border-[#EDE5E7] flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-sm text-[#121214]">{rec.system}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#FDF2F4] text-[#7A182B] font-extrabold">
                          {rec.overallScore}
                        </span>
                      </div>
                      <div className="text-stone-500">
                        {rec.term} {rec.dateTaken ? `· ${rec.dateTaken}` : ''}
                      </div>
                      {rec.details && <div className="text-stone-700 pt-1">{rec.details}</div>}
                    </div>
                    {canEditOwnData && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateStudent({
                            academicRecords: student.academicRecords.filter((r) => r.id !== rec.id),
                          })
                        }
                        className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Standardised Tests */}
          <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-extrabold text-base text-[#121214]">
                Standardised Exam Attempts ({displayedExams.length})
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex flex-wrap gap-1">
                  {['ALL', 'IELTS', 'TBAT', 'CU-AAT', 'UCAT', 'AKAT'].map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => setSelectedExamFilter(ex)}
                      className={`px-3 py-1 rounded-full font-bold cursor-pointer ${
                        selectedExamFilter === ex
                          ? 'bg-[#121214] text-white'
                          : 'bg-[#FAF8F8] border border-[#DFD5D7] text-stone-600'
                      }`}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
                {canEditOwnData && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAddExamModal(selectedExamFilter === 'ALL' ? 'IELTS' : selectedExamFilter)
                    }
                    className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Exam Score</span>
                  </button>
                )}
              </div>
            </div>

            {displayedExams.length === 0 ? (
              <div className="text-stone-400 py-6 text-center">No exam results recorded for this filter.</div>
            ) : (
              <div className="space-y-2.5">
                {displayedExams.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-4 rounded-2xl bg-[#FAF8F8] border border-[#EDE5E7] flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#121214] text-white font-bold">
                          {ex.exam}
                        </span>
                        <span className="text-base font-extrabold text-[#7A182B]">{ex.overall}</span>
                        {ex.testType && (
                          <span className="text-stone-500 font-semibold">({ex.testType})</span>
                        )}
                        {ex.dateTaken && (
                          <span className="text-stone-500">· {formatDateDisplay(ex.dateTaken)}</span>
                        )}
                        {ex.yearTaken && !ex.dateTaken && (
                          <span className="text-stone-500">
                            · {ex.yearTaken} {ex.rounds?.length ? `(${ex.rounds.join(', ')})` : ''}
                          </span>
                        )}
                      </div>

                      <div className="text-stone-600 flex flex-wrap gap-2">
                        {ex.listening && <span>L: {ex.listening}</span>}
                        {ex.reading && <span>R: {ex.reading}</span>}
                        {ex.writing && <span>W: {ex.writing}</span>}
                        {ex.speaking && <span>S: {ex.speaking}</span>}
                        {ex.biology && <span>Bio: {ex.biology}</span>}
                        {ex.chemistry && <span>Chem: {ex.chemistry}</span>}
                        {ex.physics && <span>Phys: {ex.physics}</span>}
                        {ex.math && <span>Math: {ex.math}</span>}
                        {ex.verbal && <span>Verbal: {ex.verbal}</span>}
                        {ex.verbalReasoning && <span>VR: {ex.verbalReasoning}</span>}
                        {ex.decisionMaking && <span>DM: {ex.decisionMaking}</span>}
                        {ex.quantitativeReasoning && <span>QR: {ex.quantitativeReasoning}</span>}
                        {ex.generalAptitude && <span>General: {ex.generalAptitude}</span>}
                        {ex.academicAptitude && <span>Academic: {ex.academicAptitude}</span>}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <StoredFileLink
                        fileName={ex.reportName}
                        filePath={ex.reportPath}
                        fallbackUrl={ex.reportUrl}
                        label={ex.reportName || 'View Official Report'}
                      />
                      {canEditOwnData && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStudent({
                              examResults: student.examResults.filter((item) => item.id !== ex.id),
                            })
                          }
                          className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 4: PORTFOLIO ACTIVITIES */}
      {subTab === 'activities' && (
        <div className="space-y-5 text-xs">
          {/* 6-Domain Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ACTIVITY_CATEGORIES.map((cat) => {
              const matching = (student.activities || []).filter((a) => a.category === cat.id);
              const hours = matching.reduce((sum, a) => sum + (Number(a.hours) || 0), 0);
              const isNA = Boolean(naDomainsMap[cat.id]);
              return (
                <div
                  key={cat.id}
                  className={`p-4 rounded-2xl border shadow-2xs space-y-1.5 ${
                    isNA
                      ? 'bg-stone-50 border-stone-200 opacity-65'
                      : matching.length > 0
                        ? 'bg-white border-emerald-600/40'
                        : 'bg-white border-[#E5DCDE]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-[#121214]">{cat.label}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF8F8] border border-[#E5DCDE] font-bold text-[#7A182B]">
                      {matching.length} · {hours} hrs
                    </span>
                  </div>
                  <p className="text-[11px] text-stone-500">{cat.desc}</p>
                  {isAdmin && (
                    <label className="inline-flex items-center gap-1.5 pt-1 text-[11px] font-semibold text-stone-500 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isNA}
                        onChange={(e) =>
                          onUpdateStudent({
                            activityDomainNA: {
                              ...naDomainsMap,
                              [cat.id]: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-stone-300 text-[#7A182B]"
                      />
                      <span>N/A for this student</span>
                    </label>
                  )}
                </div>
              );
            })}
          </div>

          {/* Activity List */}
          <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-extrabold text-base text-[#121214]">
                All Logged Activities ({student.activities?.length || 0} · {totalActivityHours} hrs)
              </h2>
              {canEditOwnData && (
                <button
                  type="button"
                  onClick={onOpenAddActivityModal}
                  className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Activity</span>
                </button>
              )}
            </div>

            {(student.activities || []).length === 0 ? (
              <div className="text-stone-400 py-8 text-center">No portfolio activities logged yet.</div>
            ) : (
              <div className="space-y-2.5">
                {student.activities.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-2xl bg-[#FAF8F8] border border-[#EDE5E7] flex flex-wrap items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-blue-950 text-white font-bold text-[11px]">
                          {a.category}
                        </span>
                        <span className="font-extrabold text-sm text-[#121214]">{a.title}</span>
                        {a.hours > 0 && (
                          <span className="font-bold text-[#7A182B]">{a.hours} hrs</span>
                        )}
                      </div>
                      <div className="text-stone-600">
                        {a.type}
                        {a.customType ? ` (${a.customType})` : ''}
                        {a.hostOrganisation ? ` · Host: ${a.hostOrganisation}` : ''}
                        {a.dateRange ? ` · ${a.dateRange}` : ''}
                        {a.level ? ` · ${a.level}` : ''}
                        {a.hasCost ? ` · Cost: ${a.hasCost}` : ''}
                      </div>
                      {a.conferenceOutcome && (
                        <div className="text-stone-600 italic">{a.conferenceOutcome}</div>
                      )}
                      {a.outcome && <div className="text-stone-700">{a.outcome}</div>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {a.driveLink && (
                        <a
                          href={a.driveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#DFD5D7] text-[#121214] font-semibold hover:border-[#7A182B]"
                        >
                          <ExternalLink className="w-3 h-3 text-[#7A182B]" />
                          <span>Drive Evidence</span>
                        </a>
                      )}
                      <StoredFileLink
                        fileName={a.photoName}
                        filePath={a.photoPath}
                        fallbackUrl={a.photoUrl}
                        label={a.photoName ? `Photo: ${a.photoName}` : undefined}
                      />
                      {canEditOwnData && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateStudent({
                              activities: student.activities.filter((item) => item.id !== a.id),
                            })
                          }
                          className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: CONSULTATION LOGS */}
      {subTab === 'consults' && (
        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-extrabold text-base text-[#121214]">
              Consultation History ({student.consults?.length || 0} sessions)
            </h2>
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenConsultModal}
                className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-3.5 py-2 rounded-xl inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Log Consultation</span>
              </button>
            )}
          </div>

          {(student.consults || []).length === 0 ? (
            <div className="text-stone-400 py-8 text-center">No consultation logs recorded yet.</div>
          ) : (
            <div className="space-y-3">
              {student.consults.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-2xl bg-[#FAF8F8] border border-[#EDE5E7] flex items-start justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-[#121214]">{c.topic}</span>
                      <span className="px-2 py-0.5 rounded-full bg-[#FDF2F4] text-[#7A182B] font-bold text-[10px]">
                        {formatDateDisplay(c.date)}
                      </span>
                      {c.programme && (
                        <span className="px-2 py-0.5 rounded-full bg-[#121214] text-white font-bold text-[10px]">
                          {c.programme}
                        </span>
                      )}
                    </div>
                    <p className="text-stone-700 leading-relaxed">{c.summary}</p>
                    {c.nextSteps && (
                      <div className="text-[#7A182B] font-semibold">Next Steps: {c.nextSteps}</div>
                    )}
                  </div>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateStudent({
                          consults: student.consults.filter((item) => item.id !== c.id),
                        })
                      }
                      className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
