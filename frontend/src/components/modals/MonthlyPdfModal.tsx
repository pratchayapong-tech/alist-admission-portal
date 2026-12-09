import React, { useState } from 'react';
import { Printer, X } from 'lucide-react';
import { DEFAULT_PROGRAMME_C_DETAILS } from '../../lib/constants';
import { StudentRecord } from '../../types';
import { formatDateDisplay } from '../../utils/dates';
import {
  calculateStudentProgressPct,
  getStudentFullName,
  normaliseProgrammeAProjects,
} from '../../utils/progress';

interface MonthlyPdfModalProps {
  student: StudentRecord;
  month: string;
  year: string;
  onClose: () => void;
}

export function MonthlyPdfModal({ student, month, year, onClose }: MonthlyPdfModalProps) {
  const [sections, setSections] = useState({
    plans: true,
    summary: true,
    progA: true,
    academics: true,
    exams: true,
    activities: true,
    progC: true,
    consults: true,
  });

  const toggleSec = (key: keyof typeof sections) =>
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const projects = normaliseProgrammeAProjects(student.programmeADetails);
  const progC = { ...DEFAULT_PROGRAMME_C_DETAILS, ...(student.programmeCDetails || {}) };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#E5DCDE] max-w-4xl w-full p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#121214]">
              Monthly Progress Report (PDF) · {student.nickname}
            </h2>
            <p className="text-xs text-stone-500">
              {month} {year}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl bg-[#7A182B] hover:bg-[#5E1120] text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button type="button" onClick={onClose} className="p-1.5 text-stone-400 hover:text-stone-700 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#FAF8F8] border border-[#E5DCDE] flex flex-wrap gap-3">
          {(
            [
              { key: 'plans', label: 'Target Plans (A/B/C)' },
              { key: 'summary', label: 'Parent Summary' },
              { key: 'progA', label: 'Programme A (Research)' },
              { key: 'academics', label: 'School Grades' },
              { key: 'exams', label: 'Standardised Tests' },
              { key: 'activities', label: 'Portfolio Activities' },
              { key: 'progC', label: 'Programme C (Interview)' },
              { key: 'consults', label: 'Consult Logs' },
            ] as const
          ).map((item) => (
            <label key={item.key} className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={sections[item.key]}
                onChange={() => toggleSec(item.key)}
                className="rounded border-stone-300 text-[#7A182B]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div id="alist-printable-report" className="p-6 rounded-2xl border border-[#E5DCDE] bg-white space-y-5">
          <div className="border-b border-stone-200 pb-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#7A182B]">
                A-list Admission Consultation · Monthly Progress Report
              </div>
              <h3 className="text-xl font-extrabold text-[#121214] mt-0.5">
                {student.nickname} ({getStudentFullName(student)})
              </h3>
              <div className="text-xs text-stone-500">
                {student.cycle} · {student.school} · {month} {year}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-stone-400">Overall Readiness</div>
              <div className="text-2xl font-extrabold text-[#7A182B]">
                {calculateStudentProgressPct(student)}%
              </div>
            </div>
          </div>

          {sections.summary && student.monthlySummary && (
            <div className="space-y-1">
              <div className="font-extrabold text-sm text-[#121214]">Monthly Summary</div>
              <p className="text-stone-700 leading-relaxed">{student.monthlySummary}</p>
            </div>
          )}

          {sections.plans && (
            <div className="space-y-1.5">
              <div className="font-extrabold text-sm text-[#121214]">Target Plans</div>
              <div className="text-stone-700">
                <strong>Plan A:</strong>{' '}
                {[student.portfolio1, student.portfolio2, student.portfolio3, student.portfolio4, student.portfolio5]
                  .filter(Boolean)
                  .join(', ') || '—'}
              </div>
              <div className="text-stone-700">
                <strong>Plan B:</strong>{' '}
                {[student.portfolio6, student.portfolio7, student.portfolio8, student.portfolio9, student.portfolio10]
                  .filter(Boolean)
                  .join(', ') || '—'}
              </div>
              <div className="text-stone-700">
                <strong>Plan C:</strong> {student.planC || '—'}
              </div>
            </div>
          )}

          {sections.progA && (student.programmesEnrolled || []).includes('Programme A') && (
            <div className="space-y-2">
              <div className="font-extrabold text-sm text-[#7A182B]">
                Programme A: Research & Innovation
              </div>
              {projects.map((p, idx) => (
                <div key={p.id || idx} className="p-3 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7] space-y-1">
                  <div className="font-bold text-[#121214]">
                    Project {idx + 1}: {p.projectTitle || 'Untitled Project'} (
                    {p.isFinished ? '100%' : `${p.progressPct ?? 0}%`})
                  </div>
                  {(p.coaches || []).length > 0 && (
                    <div className="text-stone-600">Coaches: {p.coaches.join(', ')}</div>
                  )}
                  {p.projectSummary && <div className="text-stone-700">{p.projectSummary}</div>}
                  {(p.progressUpdates || []).length > 0 && (
                    <div className="pt-1 space-y-1">
                      <div className="font-bold text-[#121214]">Collated Meeting Updates:</div>
                      {p.progressUpdates.map((u) => (
                        <div key={u.id} className="text-stone-600">
                          · [{formatDateDisplay(u.date)} · {u.progressPct ?? 0}%] {u.note}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {sections.academics && (student.academicRecords || []).length > 0 && (
            <div className="space-y-1">
              <div className="font-extrabold text-sm text-[#121214]">Academic Records</div>
              {student.academicRecords.map((r) => (
                <div key={r.id} className="text-stone-700">
                  · <strong>{r.system}</strong> ({r.term}): {r.overallScore} — {r.details}
                </div>
              ))}
            </div>
          )}

          {sections.exams && (student.examResults || []).length > 0 && (
            <div className="space-y-1">
              <div className="font-extrabold text-sm text-[#121214]">Standardised Exam Results</div>
              {student.examResults.map((ex) => (
                <div key={ex.id} className="text-stone-700">
                  · <strong>{ex.exam}</strong>: {ex.overall}{' '}
                  {ex.yearTaken
                    ? `(${ex.yearTaken})`
                    : ex.dateTaken
                      ? `(${formatDateDisplay(ex.dateTaken)})`
                      : ''}
                </div>
              ))}
            </div>
          )}

          {sections.activities && (student.activities || []).length > 0 && (
            <div className="space-y-1">
              <div className="font-extrabold text-sm text-[#121214]">Portfolio Activities</div>
              {student.activities.map((a) => (
                <div key={a.id} className="text-stone-700">
                  · [{a.category}] <strong>{a.title}</strong>
                  {a.hostOrganisation ? ` (${a.hostOrganisation})` : ''}{' '}
                  {a.hours ? `· ${a.hours} hrs` : ''}
                </div>
              ))}
            </div>
          )}

          {sections.progC && (student.programmesEnrolled || []).includes('Programme C') && (
            <div className="space-y-1">
              <div className="font-extrabold text-sm text-[#121214]">
                Programme C: Interview Preparation
              </div>
              {progC.meetingActivities && (
                <div className="text-stone-700">Session Notes: {progC.meetingActivities}</div>
              )}
              {progC.strengths && <div className="text-stone-700">Strengths: {progC.strengths}</div>}
              {progC.areasOfImprovement && (
                <div className="text-stone-700">Areas of Improvement: {progC.areasOfImprovement}</div>
              )}
            </div>
          )}

          {sections.consults && (student.consults || []).length > 0 && (
            <div className="space-y-1">
              <div className="font-extrabold text-sm text-[#121214]">Consultation Logs</div>
              {student.consults.map((c) => (
                <div key={c.id} className="text-stone-700">
                  · [{formatDateDisplay(c.date)}] <strong>{c.topic}:</strong> {c.summary}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
