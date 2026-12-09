import React, { useState } from 'react';
import { Award, ClipboardList, Plus, Trash2, X } from 'lucide-react';
import { api } from '../../lib/api';
import {
  DEFAULT_PROGRAMME_A_PROJECT,
  DEFAULT_PROGRAMME_C_DETAILS,
  ENROLLED_PROGRAMME_OPTIONS,
  PROGRAMME_A_AWARD_CATEGORIES,
  PROGRAMME_A_COACHES,
  PROGRAMME_A_EVENT_TYPES,
  PROGRAMME_A_PROGRESS_STAGES,
} from '../../lib/constants';
import { ProgrammeADetails, ProgrammeAProject, ProgrammeCDetails } from '../../types';
import { formatDateDisplay, getTodayStr } from '../../utils/dates';
import { normaliseProgrammeAProjects } from '../../utils/progress';
import { StoredFileLink } from '../common/StoredFileViewer';
import { ProgrammeBInlinePanel, ProgrammeBInlinePanelProps } from './ProgrammeBInlinePanel';

interface ProgrammeEnrolledSelectorProps {
  studentId?: string;
  isAdmin?: boolean;
  canEditPortfolio?: boolean;
  selectedProgrammes: string[];
  onChange: (next: string[]) => void;
  programmeADetails?: ProgrammeADetails;
  onChangeProgrammeADetails: (
    next: ProgrammeADetails | ((prev: ProgrammeADetails) => ProgrammeADetails)
  ) => void;
  programmeCDetails?: ProgrammeCDetails;
  onChangeProgrammeCDetails: (next: ProgrammeCDetails) => void;
  programmeBProps?: ProgrammeBInlinePanelProps;
}

export function ProgrammeEnrolledSelector({
  studentId,
  isAdmin = true,
  canEditPortfolio = true,
  selectedProgrammes,
  onChange,
  programmeADetails,
  onChangeProgrammeADetails,
  programmeCDetails,
  onChangeProgrammeCDetails,
  programmeBProps,
}: ProgrammeEnrolledSelectorProps) {
  const todayStr = getTodayStr();
  const [activeProjectIdx, setActiveProjectIdx] = useState(0);
  const [newMeetingDate, setNewMeetingDate] = useState(todayStr);
  const [newUpdateNote, setNewUpdateNote] = useState('');
  const [newEventType, setNewEventType] = useState('National Conference');
  const [newAwardCategory, setNewAwardCategory] = useState('Gold Medal / 1st Prize');
  const [newEventNote, setNewEventNote] = useState('');
  const [uploadingProgAImg, setUploadingProgAImg] = useState(false);

  const [showProgCForm, setShowProgCForm] = useState(false);
  const [progCFormKey, setProgCFormKey] = useState(0);
  const [progCMeetingDate, setProgCMeetingDate] = useState(todayStr);
  const [progCNextMeetingDate, setProgCNextMeetingDate] = useState('');
  const [progCDescriptiveReport, setProgCDescriptiveReport] = useState('');
  const [progCStrengths, setProgCStrengths] = useState('');
  const [progCImprovements, setProgCImprovements] = useState('');

  const toggleProg = (progId: string) => {
    if (!isAdmin) return;
    if (selectedProgrammes.includes(progId)) {
      onChange(selectedProgrammes.filter((p) => p !== progId));
    } else {
      onChange([...selectedProgrammes, progId]);
    }
  };

  const projects = normaliseProgrammeAProjects(programmeADetails);
  const safeIdx = Math.min(activeProjectIdx, Math.max(0, projects.length - 1));
  const currentProject = projects[safeIdx] || projects[0];

  const updateCurrentProject = (
    updater: Partial<ProgrammeAProject> | ((prev: ProgrammeAProject) => ProgrammeAProject)
  ) => {
    if (!isAdmin) return;
    onChangeProgrammeADetails((prev) => {
      const list = normaliseProgrammeAProjects(prev);
      const nextList = list.map((p, idx) =>
        idx === safeIdx ? (typeof updater === 'function' ? updater(p) : { ...p, ...updater }) : p
      );
      return { projects: nextList };
    });
  };

  const handleAddProject = () => {
    if (!isAdmin) return;
    const nextProject: ProgrammeAProject = {
      ...DEFAULT_PROGRAMME_A_PROJECT,
      id: `proj-${Date.now()}`,
      progressUpdates: [],
      achievements: [],
      images: [],
    };
    const nextList = [...projects, nextProject];
    onChangeProgrammeADetails({ projects: nextList });
    setActiveProjectIdx(nextList.length - 1);
  };

  const handleSaveMeetingUpdate = () => {
    if (!isAdmin || !newUpdateNote.trim()) return;
    const entry = {
      id: `upd-${Date.now()}`,
      date: newMeetingDate || todayStr,
      progressPct: currentProject.progressPct ?? 0,
      note: newUpdateNote.trim(),
    };
    updateCurrentProject((p) => ({
      ...p,
      lastMeetingDate: entry.date,
      latestUpdate: entry.note,
      progressUpdates: [entry, ...(p.progressUpdates || [])],
    }));
    setNewUpdateNote('');
  };

  const handleAddAchievement = () => {
    if (!isAdmin) return;
    const item = {
      id: `ach-${Date.now()}`,
      eventType: newEventType,
      awardCategory: newAwardCategory,
      eventNote: newEventNote.trim(),
    };
    updateCurrentProject((p) => ({
      ...p,
      achievements: [...(p.achievements || []), item],
    }));
    setNewEventNote('');
  };

  const handleAddImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0 || !isAdmin) return;

    if (!studentId) {
      alert('Please create the student profile first before uploading images.');
      e.target.value = '';
      return;
    }

    setUploadingProgAImg(true);
    try {
      for (const file of files) {
        const uploaded = await api.uploadStudentFile(studentId, 'programme-a', file);
        updateCurrentProject((p) => ({
          ...p,
          images: [
            ...(p.images || []),
            {
              id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              name: uploaded.name,
              path: uploaded.path,
            },
          ],
        }));
      }
    } catch (err) {
      alert((err as Error).message || 'Could not upload project image.');
    } finally {
      setUploadingProgAImg(false);
      e.target.value = '';
    }
  };

  const progC: ProgrammeCDetails = { ...DEFAULT_PROGRAMME_C_DETAILS, ...(programmeCDetails || {}) };

  const handleOpenAddProgrammeCNote = () => {
    setShowProgCForm(true);
    setProgCFormKey((k) => k + 1);
    setProgCMeetingDate(todayStr);
    setProgCNextMeetingDate('');
    setProgCDescriptiveReport('');
    setProgCStrengths('');
    setProgCImprovements('');
  };

  const handleUpdateProgrammeCNote = () => {
    if (
      !isAdmin ||
      (!progCDescriptiveReport.trim() && !progCStrengths.trim() && !progCImprovements.trim())
    ) {
      return;
    }

    const meetingDateVal = progCMeetingDate || todayStr;
    const nextDateVal = progCNextMeetingDate || '';
    const descVal = progCDescriptiveReport.trim();
    const strVal = progCStrengths.trim();
    const impVal = progCImprovements.trim();

    const compiledNote = [
      descVal ? `What We Did: ${descVal}` : '',
      strVal ? `Strengths: ${strVal}` : '',
      impVal ? `Areas of Improvement: ${impVal}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    const newPastNote = {
      id: `pc-note-${Date.now()}`,
      date: meetingDateVal,
      nextMeetingDate: nextDateVal,
      meetingActivities: descVal,
      strengths: strVal,
      areasOfImprovement: impVal,
      note: compiledNote,
    };

    onChangeProgrammeCDetails({
      ...progC,
      meetingDate: meetingDateVal,
      nextMeetingDate: nextDateVal,
      meetingActivities: descVal,
      strengths: strVal,
      areasOfImprovement: impVal,
      sessionHistory: [newPastNote, ...(progC.sessionHistory || [])],
    });

    setProgCDescriptiveReport('');
    setProgCStrengths('');
    setProgCImprovements('');
    setProgCNextMeetingDate('');
    setShowProgCForm(false);
  };

  return (
    <div className="space-y-4 text-xs">
      <div>
        <label className="block font-bold text-[#121214] mb-1.5">Programme Enrolled</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {ENROLLED_PROGRAMME_OPTIONS.map((opt) => {
            const checked = selectedProgrammes.includes(opt.id);
            return (
              <label
                key={opt.id}
                className={`flex items-center gap-2.5 p-3 rounded-2xl border select-none transition ${
                  isAdmin ? 'cursor-pointer' : 'cursor-default'
                } ${
                  checked
                    ? 'bg-[#FDF4F6] border-[#7A182B] text-[#121214] font-bold shadow-2xs'
                    : 'bg-white border-[#DFD5D7] text-stone-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={!isAdmin}
                  onChange={() => toggleProg(opt.id)}
                  className="w-4 h-4 rounded border-stone-300 text-[#7A182B] focus:ring-[#7A182B]"
                />
                <span className="leading-snug">{opt.fullLabel}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Programme A: Research & Innovation */}
      {selectedProgrammes.includes('Programme A') && (
        <div className="rounded-2xl overflow-hidden border border-[#7A182B]/30 bg-[#FDF4F6]/60 shadow-2xs">
          <div className="bg-[#7A182B] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-rose-200" />
              <span className="font-extrabold text-xs sm:text-sm">
                Programme A: Research & Innovation ({projects.length}{' '}
                {projects.length === 1 ? 'Project' : 'Projects'})
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
                Progress: {currentProject.isFinished ? '100%' : `${currentProject.progressPct ?? 0}%`}
              </span>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={handleAddProject}
                className="px-3 py-1 rounded-full bg-[#121214] hover:bg-stone-800 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-rose-300" />
                <span>Add Project</span>
              </button>
            )}
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-1.5 border-b border-[#E5DCDE] pb-2.5">
              {projects.map((p, idx) => (
                <button
                  key={p.id || idx}
                  type="button"
                  onClick={() => setActiveProjectIdx(idx)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                    idx === safeIdx
                      ? 'bg-white border border-[#7A182B] text-[#7A182B] shadow-2xs'
                      : 'bg-white/60 text-stone-600 hover:bg-white'
                  }`}
                >
                  <span>Project {idx + 1}</span>
                  <span className="px-1.5 py-0.5 rounded bg-stone-100 text-[10px] text-stone-700">
                    {p.isFinished ? '100%' : `${p.progressPct ?? 0}%`}
                  </span>
                </button>
              ))}
            </div>

            <div className="p-3.5 rounded-2xl bg-white border border-[#E5DCDE] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                <div className="sm:col-span-4">
                  <label className="block font-bold text-[#121214] mb-1">Programme Started Date</label>
                  <input
                    type="date"
                    disabled={!isAdmin}
                    value={currentProject.startDate || ''}
                    onChange={(e) => updateCurrentProject({ startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white disabled:bg-stone-50"
                  />
                </div>

                <div className="sm:col-span-5">
                  <label className="block font-bold text-[#121214] mb-1">
                    Research Progress Stage (0% – 100%)
                  </label>
                  <select
                    disabled={!isAdmin}
                    value={currentProject.progressPct ?? 0}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      updateCurrentProject({ progressPct: val, isFinished: val === 100 });
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white disabled:bg-stone-50 font-bold text-[#7A182B]"
                  >
                    {PROGRAMME_A_PROGRESS_STAGES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#DFD5D7] bg-[#FAF8F8] font-bold text-[#121214] select-none">
                    <input
                      type="checkbox"
                      disabled={!isAdmin}
                      checked={Boolean(currentProject.isFinished)}
                      onChange={(e) =>
                        updateCurrentProject({
                          isFinished: e.target.checked,
                          progressPct: e.target.checked ? 100 : currentProject.progressPct,
                        })
                      }
                      className="w-4 h-4 rounded border-stone-300 text-[#7A182B]"
                    />
                    <span>Finished</span>
                  </label>
                </div>
              </div>

              <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#7A182B] rounded-full transition-all"
                  style={{ width: `${currentProject.isFinished ? 100 : currentProject.progressPct ?? 0}%` }}
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#121214] mb-1.5">
                Research Coach (Multiple names can be chosen)
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PROGRAMME_A_COACHES.map((coach) => {
                  const active = (currentProject.coaches || []).includes(coach);
                  return (
                    <label
                      key={coach}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border select-none transition ${
                        isAdmin ? 'cursor-pointer' : 'cursor-default'
                      } ${
                        active
                          ? 'bg-[#121214] border-[#121214] text-white font-bold'
                          : 'bg-white border-[#DFD5D7] text-stone-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={!isAdmin}
                        checked={active}
                        onChange={() => {
                          const list = currentProject.coaches || [];
                          updateCurrentProject({
                            coaches: active ? list.filter((c) => c !== coach) : [...list, coach],
                          });
                        }}
                        className="w-3.5 h-3.5 rounded border-stone-300 text-[#7A182B]"
                      />
                      <span>{coach}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-bold text-[#121214] mb-1">Title of the Project</label>
                <input
                  type="text"
                  disabled={!isAdmin}
                  value={currentProject.projectTitle || ''}
                  onChange={(e) => updateCurrentProject({ projectTitle: e.target.value })}
                  placeholder="Enter research project title..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD5D7] bg-white disabled:bg-stone-50 font-semibold"
                />
              </div>

              <div>
                <label className="block font-bold text-[#121214] mb-1">Summary of the Project</label>
                <textarea
                  rows={2}
                  disabled={!isAdmin}
                  value={currentProject.projectSummary || ''}
                  onChange={(e) => updateCurrentProject({ projectSummary: e.target.value })}
                  placeholder="Summarise research objectives, methodology, key findings, or prototype outcomes..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white disabled:bg-stone-50"
                />
              </div>
            </div>

            {/* Continuous Project Progress Updates */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E5DCDE] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[#121214]">
                  Continuous Project Progress Updates ({(currentProject.progressUpdates || []).length} sessions saved)
                </span>
              </div>

              {isAdmin && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start">
                    <div className="sm:col-span-4">
                      <label className="block font-bold text-[#121214] mb-1">Date of Meeting</label>
                      <input
                        type="date"
                        value={newMeetingDate}
                        onChange={(e) => setNewMeetingDate(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                      />
                    </div>
                    <div className="sm:col-span-8">
                      <label className="block font-bold text-[#121214] mb-1">
                        Project Progress Update (Meeting Notes)
                      </label>
                      <textarea
                        rows={2}
                        value={newUpdateNote}
                        onChange={(e) => setNewUpdateNote(e.target.value)}
                        placeholder="Write latest research update, coach feedback, and next milestone..."
                        className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleSaveMeetingUpdate}
                      className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-semibold px-4 py-1.5 rounded-xl cursor-pointer"
                    >
                      + Save Meeting Update
                    </button>
                  </div>
                </>
              )}

              {(currentProject.progressUpdates || []).length > 0 && (
                <div className="space-y-2 pt-2 border-t border-stone-100 max-h-48 overflow-y-auto">
                  {currentProject.progressUpdates.map((upd, uIdx) => (
                    <div
                      key={upd.id}
                      className="p-2.5 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7] flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="font-bold text-[#121214]">
                          Session #{currentProject.progressUpdates.length - uIdx} ·{' '}
                          {formatDateDisplay(upd.date)} ({upd.progressPct ?? 0}%)
                        </div>
                        <div className="text-stone-600 mt-0.5">{upd.note}</div>
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            updateCurrentProject((p) => ({
                              ...p,
                              progressUpdates: p.progressUpdates.filter((item) => item.id !== upd.id),
                            }))
                          }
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

            {/* Achievements */}
            <div className="p-3.5 rounded-2xl bg-white border border-[#E5DCDE] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[#121214]">
                  Achievements (Conferences & Competitions)
                </span>
                <span className="text-[11px] font-semibold text-stone-500">
                  {(currentProject.achievements || []).length} recorded
                </span>
              </div>

              {isAdmin && (
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                  <div className="sm:col-span-4">
                    <label className="block font-bold text-[#121214] mb-1">Conference / Competition</label>
                    <select
                      value={newEventType}
                      onChange={(e) => setNewEventType(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                    >
                      {PROGRAMME_A_EVENT_TYPES.map((ev) => (
                        <option key={ev} value={ev}>{ev}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block font-bold text-[#121214] mb-1">Award Category</label>
                    <select
                      value={newAwardCategory}
                      onChange={(e) => setNewAwardCategory(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl border border-[#DFD5D7] bg-white font-bold text-[#7A182B]"
                    >
                      {PROGRAMME_A_AWARD_CATEGORIES.map((aw) => (
                        <option key={aw} value={aw}>{aw}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-4 flex gap-1.5">
                    <div className="flex-1">
                      <label className="block font-bold text-[#121214] mb-1">Event Name / Note</label>
                      <input
                        type="text"
                        value={newEventNote}
                        onChange={(e) => setNewEventNote(e.target.value)}
                        placeholder="e.g., Symposium 2026"
                        className="w-full px-2.5 py-2 rounded-xl border border-[#DFD5D7]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleAddAchievement}
                      className="self-end bg-[#7A182B] text-white font-bold px-3 py-2 rounded-xl cursor-pointer shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              )}

              {(currentProject.achievements || []).length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {currentProject.achievements.map((ach) => (
                    <div
                      key={ach.id}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7]"
                    >
                      <div>
                        <span className="font-bold text-[#121214]">{ach.eventType}</span> ·{' '}
                        <span className="font-extrabold text-[#7A182B]">{ach.awardCategory}</span>
                        {ach.eventNote && <span className="text-stone-500"> ({ach.eventNote})</span>}
                      </div>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            updateCurrentProject((p) => ({
                              ...p,
                              achievements: p.achievements.filter((a) => a.id !== ach.id),
                            }))
                          }
                          className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Project & Presentation Images */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="font-bold text-[#121214]">Project & Presentation Images</div>
              {isAdmin && (
                <label className="bg-[#121214] hover:bg-stone-800 text-white font-semibold px-3.5 py-2 rounded-full inline-flex items-center gap-1.5 cursor-pointer">
                  <Plus className="w-3.5 h-3.5 text-rose-300" />
                  <span>{uploadingProgAImg ? 'Uploading...' : 'Add Images'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingProgAImg}
                    onChange={handleAddImages}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {(currentProject.images || []).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {currentProject.images.map((img) => (
                  <div
                    key={img.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-[#DFD5D7]"
                  >
                    <StoredFileLink fileName={img.name} filePath={img.path} fallbackUrl={img.url} />
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() =>
                          updateCurrentProject((p) => ({
                            ...p,
                            images: p.images.filter((i) => i.id !== img.id),
                          }))
                        }
                        className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Programme B: Academic & Portfolio Consultation */}
      {selectedProgrammes.includes('Programme B') && programmeBProps && (
        <ProgrammeBInlinePanel
          {...programmeBProps}
          studentId={studentId}
          isAdmin={isAdmin}
          canEditPortfolio={canEditPortfolio}
        />
      )}

      {/* Programme C: Interview Preparation */}
      {selectedProgrammes.includes('Programme C') && (
        <div className="rounded-2xl overflow-hidden border border-[#121214]/25 bg-[#FAF8F8] shadow-2xs">
          <div className="bg-[#121214] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-rose-300" />
              <span className="font-extrabold text-xs sm:text-sm">
                Programme C: Interview Preparation (Descriptive Report)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/15 text-[11px] font-bold">
                {(progC.sessionHistory || []).length} past meetings
              </span>
            </div>

            {isAdmin && (
              <button
                type="button"
                onClick={handleOpenAddProgrammeCNote}
                className="px-3 py-1 rounded-full bg-[#7A182B] hover:bg-[#5E1120] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-rose-200" />
                <span>Add Meeting Note</span>
              </button>
            )}
          </div>

          <div className="p-4 sm:p-5 space-y-4">
            {isAdmin && showProgCForm && (
              <div
                key={progCFormKey}
                className="p-4 rounded-2xl bg-white border border-[#E5DCDE] space-y-3 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-[#121214]">New Meeting Note (5 Fields)</span>
                  <button
                    type="button"
                    onClick={() => setShowProgCForm(false)}
                    className="text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#121214] mb-1">Date of Meeting</label>
                    <input
                      type="date"
                      value={progCMeetingDate}
                      onChange={(e) => setProgCMeetingDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#7A182B] mb-1">Next Meeting Date</label>
                    <input
                      type="date"
                      value={progCNextMeetingDate}
                      onChange={(e) => setProgCNextMeetingDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#121214] mb-1">
                    What We Did in the Meeting (Descriptive Report)
                  </label>
                  <textarea
                    rows={2}
                    value={progCDescriptiveReport}
                    onChange={(e) => setProgCDescriptiveReport(e.target.value)}
                    placeholder="Describe MMI stations, panel questions, ethical case discussions, or mock simulations practised..."
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-[#121214] mb-1">Strengths Observed</label>
                    <textarea
                      rows={2}
                      value={progCStrengths}
                      onChange={(e) => setProgCStrengths(e.target.value)}
                      placeholder="e.g., Structured ethical reasoning, empathy, clear communication..."
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-[#7A182B] mb-1">Areas of Improvement</label>
                    <textarea
                      rows={2}
                      value={progCImprovements}
                      onChange={(e) => setProgCImprovements(e.target.value)}
                      placeholder="e.g., Conciseness under 3-minute timer, linking clinical examples..."
                      className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleUpdateProgrammeCNote}
                    className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Update
                  </button>
                </div>
              </div>
            )}

            <div className="p-4 rounded-2xl bg-white border border-[#E5DCDE] space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-xs text-[#121214]">
                  Past Meeting Results ({(progC.sessionHistory || []).length})
                </span>
                {isAdmin && !showProgCForm && (
                  <button
                    type="button"
                    onClick={handleOpenAddProgrammeCNote}
                    className="text-xs font-bold text-[#7A182B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Meeting Note</span>
                  </button>
                )}
              </div>

              {(progC.sessionHistory || []).length === 0 ? (
                <div className="text-stone-400 italic py-2">
                  No past interview meeting notes recorded yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {(progC.sessionHistory || []).map((item, sIdx) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7] flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 font-bold text-[#121214]">
                          <span className="px-2 py-0.5 rounded-full bg-[#121214] text-white text-[10px]">
                            Meeting #{(progC.sessionHistory || []).length - sIdx}
                          </span>
                          <span>Date: {formatDateDisplay(item.date)}</span>
                          {item.nextMeetingDate && (
                            <span className="text-[#7A182B]">
                              · Next Meeting: {formatDateDisplay(item.nextMeetingDate)}
                            </span>
                          )}
                        </div>
                        {item.meetingActivities && (
                          <div className="text-stone-700">
                            <strong className="text-[#121214]">Descriptive Report:</strong>{' '}
                            {item.meetingActivities}
                          </div>
                        )}
                        {item.strengths && (
                          <div className="text-stone-700">
                            <strong className="text-[#121214]">Strengths Observed:</strong>{' '}
                            {item.strengths}
                          </div>
                        )}
                        {item.areasOfImprovement && (
                          <div className="text-stone-700">
                            <strong className="text-[#7A182B]">Areas of Improvement:</strong>{' '}
                            {item.areasOfImprovement}
                          </div>
                        )}
                      </div>

                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() =>
                            onChangeProgrammeCDetails({
                              ...progC,
                              sessionHistory: (progC.sessionHistory || []).filter(
                                (x) => x.id !== item.id
                              ),
                            })
                          }
                          className="text-stone-400 hover:text-[#7A182B] cursor-pointer shrink-0"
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
        </div>
      )}
    </div>
  );
}
