import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { EXAM_YEARS, MONTH_NAMES } from '../../lib/constants';
import { StudentRecord } from '../../types';
import { getStudentFullName } from '../../utils/progress';

interface MonthlyProgressViewProps {
  students: StudentRecord[];
  month: string;
  setMonth: (m: string) => void;
  year: string;
  setYear: (y: string) => void;
  onUpdateStudent: (id: string, patch: Partial<StudentRecord>) => Promise<void> | void;
  onOpenPdfPreview: (student: StudentRecord) => void;
  triggerToast: (msg: string) => void;
}

export function MonthlyProgressView({
  students,
  month,
  setMonth,
  year,
  setYear,
  onUpdateStudent,
  onOpenPdfPreview,
  triggerToast,
}: MonthlyProgressViewProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const sentCount = students.filter((s) => s.monthlySent).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214]">Monthly Progress</h1>
          <p className="text-xs text-stone-500 mt-1">
            Prepare parent progress summaries and export customised PDF reports
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5DCDE] font-bold text-[#121214]">
            Sent {sentCount}/{students.length}
          </span>
          <select
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
          >
            {MONTH_NAMES.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
          >
            {EXAM_YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {students.map((s) => {
          const val = drafts[s.id] !== undefined ? drafts[s.id] : s.monthlySummary || '';
          return (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs space-y-3.5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{s.avatar}</span>
                  <div>
                    <div className="font-extrabold text-base text-[#121214]">{s.nickname}</div>
                    <div className="text-xs text-stone-500">
                      {getStudentFullName(s)} · {s.cycle}
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                    s.monthlySent ? 'bg-[#121214] text-white' : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {s.monthlySent ? '✓ Marked Sent' : 'Not Sent'}
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#121214] mb-1">
                  Monthly Summary to Parents ({month} {year})
                </label>
                <textarea
                  rows={3}
                  value={val}
                  onChange={(e) => setDrafts((prev) => ({ ...prev, [s.id]: e.target.value }))}
                  onBlur={() => {
                    if (val !== (s.monthlySummary || '')) {
                      onUpdateStudent(s.id, { monthlySummary: val });
                      triggerToast(`Saved monthly summary for ${s.nickname}`);
                    }
                  }}
                  placeholder={`Summarise ${s.nickname}'s progress for ${month} ${year}...`}
                  className="w-full rounded-xl border border-[#DFD5D7] bg-[#FAF8F8] p-3 text-xs focus:bg-white focus:border-[#7A182B] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenPdfPreview({ ...s, monthlySummary: val })}
                  className="bg-[#7A182B] hover:bg-[#5E1120] text-white text-xs font-semibold px-4 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Generate Monthly Progress (PDF)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onUpdateStudent(s.id, { monthlySent: !s.monthlySent });
                    triggerToast(s.monthlySent ? 'Reverted to Not Sent' : 'Marked as Sent');
                  }}
                  className="px-3.5 py-2 rounded-xl border border-[#DFD5D7] hover:bg-[#FAF8F8] text-xs font-semibold text-[#121214] cursor-pointer"
                >
                  {s.monthlySent ? 'Unmark Sent' : '✓ Mark as Sent'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
