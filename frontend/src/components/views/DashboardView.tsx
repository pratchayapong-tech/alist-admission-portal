import React from 'react';
import { StudentRecord } from '../../types';
import {
  calculateStudentProgressPct,
  getProgressBarColorClass,
  getStudentFullName,
} from '../../utils/progress';

interface DashboardViewProps {
  students: StudentRecord[];
  selectedCohort: string;
  setSelectedCohort: (c: string) => void;
  onOpenStudent: (id: string) => void;
}

export function DashboardView({
  students,
  selectedCohort,
  setSelectedCohort,
  onOpenStudent,
}: DashboardViewProps) {
  const cohortList = students.filter((s) => s.cycle === selectedCohort);
  const avgProgress =
    cohortList.length > 0
      ? Math.round(
          cohortList.reduce((sum, s) => sum + calculateStudentProgressPct(s), 0) / cohortList.length
        )
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214]">Progress Dashboard</h1>
          <p className="text-xs text-stone-500 mt-1">
            Cohort readiness overview across TCAS 69–80 cycles
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {['TCAS 69', 'TCAS 70', 'TCAS 71', 'TCAS 72'].map((c) => {
          const list = students.filter((s) => s.cycle === c);
          const avg =
            list.length > 0
              ? Math.round(
                  list.reduce((sum, s) => sum + calculateStudentProgressPct(s), 0) / list.length
                )
              : 0;
          const active = selectedCohort === c;
          return (
            <div
              key={c}
              onClick={() => setSelectedCohort(c)}
              className={`bg-white rounded-2xl p-5 border-2 cursor-pointer transition shadow-2xs ${
                active ? 'border-[#7A182B]' : 'border-[#E5DCDE] hover:border-stone-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-base text-[#121214]">{c}</span>
                <span className="text-xs text-stone-500 font-semibold">{list.length} students</span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-[#7A182B]">
                  {list.length > 0 ? `${avg}%` : '—'}
                </span>
                <span className="text-xs text-stone-500">avg readiness</span>
              </div>
              <div className="mt-3 w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className={`h-full ${getProgressBarColorClass(avg)} rounded-full`}
                  style={{ width: `${avg}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-[#E5DCDE] p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base text-[#121214]">
            {selectedCohort} Student Breakdown ({cohortList.length} students · {avgProgress}% average)
          </h3>
        </div>

        {cohortList.length === 0 ? (
          <div className="text-xs text-stone-400 py-6 text-center">
            No active students in {selectedCohort}.
          </div>
        ) : (
          <div className="space-y-2.5">
            {cohortList.map((s) => {
              const pct = calculateStudentProgressPct(s);
              return (
                <div
                  key={s.id}
                  onClick={() => onOpenStudent(s.id)}
                  className="p-3.5 rounded-xl bg-[#FAF8F8] hover:bg-[#FDF2F4] border border-[#EDE5E7] flex items-center justify-between gap-4 cursor-pointer transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{s.avatar}</span>
                    <div>
                      <div className="font-bold text-xs text-[#121214]">
                        {s.nickname} ({getStudentFullName(s)})
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {s.school} · {(s.programmesEnrolled || []).join(', ') || 'No Programme'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 w-44">
                    <div className="flex-1 h-2 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${getProgressBarColorClass(pct)} rounded-full`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs font-extrabold text-[#7A182B] w-9 text-right">
                      {pct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
