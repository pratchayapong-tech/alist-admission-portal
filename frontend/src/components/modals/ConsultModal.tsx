import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  DEFAULT_PROGRAMME_C_DETAILS,
  ENROLLED_PROGRAMME_OPTIONS,
  PROGRAMME_A_PROGRESS_STAGES,
} from '../../lib/constants';
import { ConsultRecord, StudentRecord } from '../../types';
import { formatDateDisplay, getTodayStr } from '../../utils/dates';
import { getStudentFullName, normaliseProgrammeAProjects } from '../../utils/progress';

export interface ConsultSavePayload {
  consultEntry: ConsultRecord;
  relevantProgramme: string;
  newStatus: 'on_plan' | 'concern' | 'urgent';
  nextApptDate: string;
  nextApptTime: string;
  progAProjectId?: string;
  progAProgressPct?: number;
  progCDetailsPayload?: {
    nextMeetingDate: string;
    meetingActivities: string;
    strengths: string;
    areasOfImprovement: string;
  };
}

interface ConsultModalProps {
  student: StudentRecord;
  onClose: () => void;
  onSave: (payload: ConsultSavePayload) => Promise<void> | void;
}

export function ConsultModal({ student, onClose, onSave }: ConsultModalProps) {
  const todayStr = getTodayStr();
  const existingProjects = useMemo(
    () => normaliseProgrammeAProjects(student.programmeADetails),
    [student.programmeADetails]
  );

  const [date, setDate] = useState(todayStr);
  const [relevantProgramme, setRelevantProgramme] = useState(
    student.programmesEnrolled?.[0] || 'Programme B'
  );
  const [newStatus, setNewStatus] = useState<'on_plan' | 'concern' | 'urgent'>(
    student.status || 'on_plan'
  );

  const [topic, setTopic] = useState('');
  const [summary, setSummary] = useState('');
  const [nextSteps, setNextSteps] = useState('');
  const [nextApptDate, setNextApptDate] = useState(student.nextApptDate || '');
  const [nextApptTime, setNextApptTime] = useState(student.nextApptTime || '16:00 - 17:00');

  const [progAProjectId, setProgAProjectId] = useState(existingProjects[0]?.id || 'proj-1');
  const selectedProgAProject =
    existingProjects.find((p) => p.id === progAProjectId) || existingProjects[0];
  const [progAProgressPct, setProgAProgressPct] = useState(selectedProgAProject?.progressPct ?? 0);
  const [progAUpdateNote, setProgAUpdateNote] = useState('');
  const [progANextMilestone, setProgANextMilestone] = useState('');

  const existingProgC = student.programmeCDetails || DEFAULT_PROGRAMME_C_DETAILS;
  const [progCNextMeetingDate, setProgCNextMeetingDate] = useState(
    existingProgC.nextMeetingDate || student.nextApptDate || ''
  );
  const [progCDescriptiveReport, setProgCDescriptiveReport] = useState('');
  const [progCStrengths, setProgCStrengths] = useState('');
  const [progCImprovements, setProgCImprovements] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (relevantProgramme === 'Programme A') {
      if (!progAUpdateNote.trim()) return;
      const projTitle = selectedProgAProject?.projectTitle?.trim() || 'Research Project Update';
      onSave({
        relevantProgramme: 'Programme A',
        newStatus,
        nextApptDate: nextApptDate || student.nextApptDate,
        nextApptTime: nextApptTime || student.nextApptTime,
        progAProjectId,
        progAProgressPct,
        consultEntry: {
          id: `c-${Date.now()}`,
          date: date || todayStr,
          topic: `${projTitle} (${progAProgressPct}%)`,
          summary: progAUpdateNote.trim(),
          nextSteps: progANextMilestone.trim(),
        },
      });
      return;
    }

    if (relevantProgramme === 'Programme C') {
      if (!progCDescriptiveReport.trim() && !progCStrengths.trim() && !progCImprovements.trim()) {
        return;
      }
      const combinedSummary = [
        progCDescriptiveReport.trim() ? `What We Did: ${progCDescriptiveReport.trim()}` : '',
        progCStrengths.trim() ? `Strengths: ${progCStrengths.trim()}` : '',
        progCImprovements.trim() ? `Areas of Improvement: ${progCImprovements.trim()}` : '',
      ]
        .filter(Boolean)
        .join(' · ');

      onSave({
        relevantProgramme: 'Programme C',
        newStatus,
        nextApptDate: progCNextMeetingDate || nextApptDate || student.nextApptDate,
        nextApptTime: nextApptTime || student.nextApptTime,
        progCDetailsPayload: {
          nextMeetingDate: progCNextMeetingDate,
          meetingActivities: progCDescriptiveReport.trim(),
          strengths: progCStrengths.trim(),
          areasOfImprovement: progCImprovements.trim(),
        },
        consultEntry: {
          id: `c-${Date.now()}`,
          date: date || todayStr,
          topic: 'Interview Preparation Session',
          summary: combinedSummary,
          nextSteps: progCNextMeetingDate
            ? `Next Meeting: ${formatDateDisplay(progCNextMeetingDate)}`
            : '',
        },
      });
      return;
    }

    if (!topic.trim() || !summary.trim()) return;
    onSave({
      relevantProgramme: 'Programme B',
      newStatus,
      nextApptDate,
      nextApptTime,
      consultEntry: {
        id: `c-${Date.now()}`,
        date: date || todayStr,
        topic: topic.trim(),
        summary: summary.trim(),
        nextSteps: nextSteps.trim(),
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#E5DCDE] max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-4 text-xs">
        <div className="flex items-start justify-between border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#121214]">
              Log Consultation · {student.nickname}
            </h2>
            <p className="text-xs text-stone-500">
              {getStudentFullName(student)} · {student.cycle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#121214] mb-1">
                {relevantProgramme === 'Programme C' ? 'Date of Meeting' : 'Session Date'}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
              />
            </div>

            <div>
              <label className="block font-bold text-[#7A182B] mb-1">Relevant Programme</label>
              <select
                value={relevantProgramme}
                onChange={(e) => setRelevantProgramme(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-bold text-[#121214]"
              >
                {ENROLLED_PROGRAMME_OPTIONS.map((p) => (
                  <option key={p.id} value={p.id}>{p.fullLabel}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#121214] mb-1">Care Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as 'on_plan' | 'concern' | 'urgent')}
                className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
              >
                <option value="on_plan">⚫ On Plan</option>
                <option value="concern">🟡 Watchlist / Concern</option>
                <option value="urgent">🔴 Urgent Care</option>
              </select>
            </div>
          </div>

          {relevantProgramme === 'Programme A' && (
            <div className="p-4 rounded-2xl bg-[#FDF4F6]/70 border border-[#7A182B]/25 space-y-3">
              <div className="font-extrabold text-[#7A182B]">
                Programme A: Research & Innovation Session Update
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-[#121214] mb-1">Research Project</label>
                  <select
                    value={progAProjectId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setProgAProjectId(nextId);
                      const found = existingProjects.find((p) => p.id === nextId);
                      if (found) setProgAProgressPct(found.progressPct ?? 0);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
                  >
                    {existingProjects.map((proj, idx) => (
                      <option key={proj.id || idx} value={proj.id}>
                        Project {idx + 1}: {proj.projectTitle || 'Untitled Project'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-[#121214] mb-1">
                    Progress Stage (0% – 100%)
                  </label>
                  <select
                    value={progAProgressPct}
                    onChange={(e) => setProgAProgressPct(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-bold text-[#7A182B]"
                  >
                    {PROGRAMME_A_PROGRESS_STAGES.map((st) => (
                      <option key={st.value} value={st.value}>{st.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#121214] mb-1">
                  Project Progress Update (Meeting Notes) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={progAUpdateNote}
                  onChange={(e) => setProgAUpdateNote(e.target.value)}
                  placeholder="Write latest research update, methodology progress, or coach feedback..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                />
              </div>

              <div>
                <label className="block font-bold text-[#7A182B] mb-1">Next Milestone / Action</label>
                <input
                  type="text"
                  value={progANextMilestone}
                  onChange={(e) => setProgANextMilestone(e.target.value)}
                  placeholder="e.g., Complete statistical analysis by next session..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                />
              </div>
            </div>
          )}

          {relevantProgramme === 'Programme B' && (
            <>
              <div>
                <label className="block font-bold text-[#121214] mb-1">Session Topic *</label>
                <input
                  required
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., Portfolio Review & Exam Timeline"
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#121214] mb-1">
                  Consultation Notes & Summary *
                </label>
                <textarea
                  required
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Summarise discussion points, academic/exam readiness, and recommendations..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#7A182B] mb-1">Next Steps</label>
                <input
                  type="text"
                  value={nextSteps}
                  onChange={(e) => setNextSteps(e.target.value)}
                  placeholder="Action items before next meeting..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
            </>
          )}

          {relevantProgramme === 'Programme C' && (
            <div className="p-4 rounded-2xl bg-[#FAF8F8] border border-[#121214]/20 space-y-3">
              <div className="font-extrabold text-[#121214]">
                Programme C: Interview Preparation (5 Meeting Fields)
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

              <div>
                <label className="block font-bold text-[#121214] mb-1">
                  What We Did in the Meeting (Descriptive Report) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={progCDescriptiveReport}
                  onChange={(e) => setProgCDescriptiveReport(e.target.value)}
                  placeholder="Describe MMI stations, panel questions, ethical case discussions..."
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
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#7A182B] mb-1">Areas of Improvement</label>
                  <textarea
                    rows={2}
                    value={progCImprovements}
                    onChange={(e) => setProgCImprovements(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#DFD5D7] bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          {relevantProgramme !== 'Programme C' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-stone-100">
              <div>
                <label className="block font-bold text-[#121214] mb-1">Next Appointment Date</label>
                <input
                  type="date"
                  value={nextApptDate}
                  onChange={(e) => setNextApptDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#121214] mb-1">Next Appointment Time</label>
                <input
                  type="text"
                  value={nextApptTime}
                  onChange={(e) => setNextApptTime(e.target.value)}
                  placeholder="e.g., 16:00 - 17:30"
                  className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7]"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#DFD5D7] font-semibold text-stone-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold cursor-pointer"
            >
              Save Consultation
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
