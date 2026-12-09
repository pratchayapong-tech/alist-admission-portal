import React from 'react';
import { Calendar, Search, Trash2, X } from 'lucide-react';
import {
  DEFAULT_ADMISSION_OUTCOMES,
  ENROLLED_PROGRAMME_OPTIONS,
  TCAS_CYCLES,
} from '../../lib/constants';
import { StudentRecord } from '../../types';
import { formatDateDisplay, isOverdue } from '../../utils/dates';
import {
  calculateStudentProgressPct,
  getLatestExamScore,
  getStudentFullName,
} from '../../utils/progress';

interface StudentsOverviewViewProps {
  isAdmin: boolean;
  kpiStats: {
    total: number;
    onPlan: number;
    concern: number;
    urgent: number;
    thisWeek: number;
    overdue: number;
  };
  filteredStudents: StudentRecord[];
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  filterCycle: string;
  setFilterCycle: (v: string) => void;
  filterProgramme: string;
  setFilterProgramme: (v: string) => void;
  filterStatus: string;
  setFilterStatus: (v: string) => void;
  sortBy: string;
  setSortBy: (v: string) => void;
  showExited: boolean;
  setShowExited: (v: boolean) => void;
  viewMode: 'cards' | 'table';
  setViewMode: (v: 'cards' | 'table') => void;
  onOpenStudent: (id: string) => void;
  onOpenConsult: (student: StudentRecord) => void;
  onSoftDeleteStudent: (id: string) => void;
}

export function StudentsOverviewView({
  isAdmin,
  kpiStats,
  filteredStudents,
  searchQuery,
  setSearchQuery,
  filterCycle,
  setFilterCycle,
  filterProgramme,
  setFilterProgramme,
  filterStatus,
  setFilterStatus,
  sortBy,
  setSortBy,
  showExited,
  setShowExited,
  viewMode,
  setViewMode,
  onOpenStudent,
  onOpenConsult,
  onSoftDeleteStudent,
}: StudentsOverviewViewProps) {
  const statusBadge = (status?: StudentRecord['status']) => {
    if (!isAdmin || !status) return null;
    if (status === 'on_plan') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-[#121214] text-xs font-bold border border-stone-200">
          <span className="w-2 h-2 rounded-full bg-[#121214]" />
          On Plan
        </span>
      );
    }
    if (status === 'concern') {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          Watchlist / Concern
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF2F4] text-[#7A182B] text-xs font-bold border border-[#F3C6CF]">
        <span className="w-2 h-2 rounded-full bg-[#7A182B]" />
        Urgent Care
      </span>
    );
  };

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    filterCycle !== 'ALL' ||
    filterProgramme !== 'ALL' ||
    filterStatus !== 'ALL';

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214]">
            {isAdmin ? 'Students Overview' : 'My Student Profile'}
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Track academic progress, standardised exams, and Programme A, B & C milestones
          </p>
        </div>

        {/* Admin-only Care Status & Appointment KPI cards */}
        {isAdmin && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {[
              { id: 'ALL', label: 'Active Students', value: kpiStats.total, accent: 'border-[#7A182B] text-[#121214]' },
              { id: 'on_plan', label: 'On Plan', value: kpiStats.onPlan, accent: 'border-[#E5DCDE] text-[#121214]' },
              { id: 'concern', label: 'Watchlist / Concern', value: kpiStats.concern, accent: 'border-[#E5DCDE] text-amber-700' },
              { id: 'urgent', label: 'Urgent Care', value: kpiStats.urgent, accent: 'border-[#E5DCDE] text-[#7A182B]' },
              { id: 'this_week', label: 'Appts This Week', value: kpiStats.thisWeek, accent: 'border-[#E5DCDE] text-[#121214]' },
              { id: 'overdue', label: 'Overdue Appts', value: kpiStats.overdue, accent: 'border-[#E5DCDE] text-[#7A182B]' },
            ].map((card) => {
              const isSelected = filterStatus === card.id;
              return (
                <div
                  key={card.id}
                  onClick={() => setFilterStatus(isSelected && card.id !== 'ALL' ? 'ALL' : card.id)}
                  className={`bg-white rounded-2xl px-4 py-3 border-2 cursor-pointer transition shadow-2xs ${
                    isSelected ? 'border-[#7A182B]' : card.accent
                  }`}
                >
                  <div className={`text-2xl font-extrabold ${card.accent.split(' ')[1]}`}>{card.value}</div>
                  <div className="text-[11px] font-semibold text-stone-500 mt-0.5 truncate">{card.label}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Admin Search & Filters */}
      {isAdmin && (
        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-4 shadow-2xs space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, nickname, school, student ID..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#DFD5D7] focus:border-[#7A182B] focus:outline-none"
              />
            </div>

            <select
              value={filterCycle}
              onChange={(e) => setFilterCycle(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#DFD5D7] bg-white font-semibold text-[#121214]"
            >
              <option value="ALL">All TCAS Cycles (69–80)</option>
              {TCAS_CYCLES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={filterProgramme}
              onChange={(e) => setFilterProgramme(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#DFD5D7] bg-white font-semibold text-[#121214]"
            >
              <option value="ALL">All Programmes (A–C)</option>
              {ENROLLED_PROGRAMME_OPTIONS.map((p) => (
                <option key={p.id} value={p.id}>{p.fullLabel}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl border border-[#DFD5D7] bg-white font-semibold text-[#121214]"
            >
              <option value="nickname">Sort: Nickname</option>
              <option value="firstName">Sort: First Name</option>
              <option value="progress">Sort: Overall Progress %</option>
              <option value="nextAppt">Sort: Next Appointment</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-4 text-xs">
              <label className="flex items-center gap-2 text-stone-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showExited}
                  onChange={(e) => setShowExited(e.target.checked)}
                  className="rounded border-stone-300 text-[#7A182B]"
                />
                <span>Show inactive / exited students</span>
              </label>

              {hasActiveFilters && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setFilterCycle('ALL');
                    setFilterProgramme('ALL');
                    setFilterStatus('ALL');
                  }}
                  className="text-[#7A182B] font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear Filters</span>
                </button>
              )}
            </div>

            <div className="inline-flex rounded-xl bg-[#F4EFEF] p-1 border border-[#E5DCDE] text-xs">
              <button
                onClick={() => setViewMode('cards')}
                className={`px-3.5 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                  viewMode === 'cards' ? 'bg-white text-[#121214] shadow-2xs' : 'text-stone-600'
                }`}
              >
                Consult Progress
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`px-3.5 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-[#121214] shadow-2xs' : 'text-stone-600'
                }`}
              >
                Comparison Table
              </button>
            </div>
          </div>
        </div>
      )}

      {filteredStudents.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E5DCDE] p-12 text-center space-y-2">
          <div className="text-sm font-bold text-[#121214]">No matching students found</div>
          <p className="text-xs text-stone-500">
            {isAdmin
              ? 'Add a new student using "+ Add Student" or adjust your search filters.'
              : 'Your account is not linked to an active student profile yet. Please contact your advisor.'}
          </p>
        </div>
      ) : viewMode === 'cards' || !isAdmin ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filteredStudents.map((s) => {
            const latestConsult = s.consults?.[0];
            const progressPct = calculateStudentProgressPct(s);
            const planAText = [s.portfolio1, s.portfolio2, s.portfolio3, s.portfolio4, s.portfolio5]
              .filter(Boolean)
              .join(', ');
            const outcomes = s.admissionOutcomes || DEFAULT_ADMISSION_OUTCOMES;

            return (
              <div
                key={s.id}
                className="bg-white rounded-2xl border border-[#E5DCDE] hover:border-[#7A182B]/40 p-5 shadow-2xs transition flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-full bg-[#FDF2F4] border border-[#7A182B]/20 flex items-center justify-center text-2xl shrink-0">
                        {s.avatar}
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-extrabold text-lg text-[#121214]">{s.nickname}</h3>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#FAF8F8] border border-[#E5DCDE] text-[#7A182B]">
                            {progressPct}%
                          </span>
                          {outcomes.isAllDone && (
                            <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-900 text-emerald-100">
                              ✓ All Done
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-stone-500">
                          {getStudentFullName(s)} · {s.id}
                        </div>
                      </div>
                    </div>

                    {statusBadge(s.status)}
                  </div>

                  <div className="mt-3 text-xs text-stone-600 flex flex-wrap items-center gap-1.5">
                    <span className="font-bold text-[#121214]">{s.cycle}</span>
                    <span>/</span>
                    <span>{s.school}</span>
                    <span>/</span>
                    <span className="font-semibold text-[#7A182B]">
                      {(s.programmesEnrolled || []).join(', ') || 'No Programme'}
                    </span>
                  </div>

                  {planAText && (
                    <div className="mt-2 text-[11px] text-stone-600">
                      <strong className="text-[#121214]">Plan A:</strong> {planAText}
                      {outcomes.finalSelection && (
                        <span className="ml-2 text-[#7A182B] font-bold">
                          · Confirmed: {outcomes.finalSelection}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="mt-3.5 p-3.5 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7] text-xs space-y-1">
                    {latestConsult ? (
                      <div className="text-stone-700 line-clamp-1">
                        <span className="font-bold text-[#121214]">
                          {formatDateDisplay(latestConsult.date)}:
                        </span>{' '}
                        {latestConsult.topic}
                      </div>
                    ) : (
                      <div className="text-stone-400">No consultation notes recorded yet</div>
                    )}

                    {s.nextApptDate ? (
                      <div
                        className={`font-semibold flex items-center gap-1.5 ${
                          isOverdue(s.nextApptDate) ? 'text-[#7A182B]' : 'text-[#121214]'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#7A182B]" />
                        <span>
                          Next Appt: {formatDateDisplay(s.nextApptDate)} ({s.nextApptTime})
                          {isOverdue(s.nextApptDate) ? ' · Overdue' : ''}
                        </span>
                      </div>
                    ) : (
                      <div className="text-stone-400">Next appointment not yet scheduled</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  {isAdmin && (
                    <button
                      onClick={() => onOpenConsult(s)}
                      className="bg-[#7A182B] hover:bg-[#5E1120] text-white text-xs font-semibold px-4 py-2 rounded-full shadow-2xs transition cursor-pointer"
                    >
                      + Consult
                    </button>
                  )}
                  <button
                    onClick={() => onOpenStudent(s.id)}
                    className="bg-white hover:bg-[#FAF8F8] text-[#121214] border border-[#DFD5D7] text-xs font-semibold px-4 py-2 rounded-full transition cursor-pointer"
                  >
                    Open Profile
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => onSoftDeleteStudent(s.id)}
                      title="Move profile to 30-day Bin"
                      className="bg-white hover:bg-[#FDF2F4] text-stone-500 hover:text-[#7A182B] border border-[#DFD5D7] text-xs font-semibold px-3 py-2 rounded-full transition inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E5DCDE] overflow-x-auto shadow-2xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#121214] text-white">
                <th className="py-3 px-4 font-bold">Student</th>
                <th className="py-3 px-3 font-bold">TCAS</th>
                <th className="py-3 px-3 font-bold">Programmes</th>
                <th className="py-3 px-3 font-bold">Plan A</th>
                <th className="py-3 px-3 font-bold">IELTS</th>
                <th className="py-3 px-3 font-bold">TBAT / CU-AAT</th>
                <th className="py-3 px-3 font-bold">Progress</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredStudents.map((s) => {
                const ielts = getLatestExamScore(s, 'IELTS');
                const tbat = getLatestExamScore(s, 'TBAT');
                const cuaat = getLatestExamScore(s, 'CU-AAT');
                return (
                  <tr key={s.id} className="hover:bg-[#FAF8F8]">
                    <td className="py-3 px-4 font-bold text-[#121214]">
                      {s.avatar} {s.nickname} ({getStudentFullName(s)})
                    </td>
                    <td className="py-3 px-3 font-semibold">{s.cycle}</td>
                    <td className="py-3 px-3 text-stone-600">
                      {(s.programmesEnrolled || []).join(', ') || '—'}
                    </td>
                    <td className="py-3 px-3 text-[#7A182B] font-semibold">
                      {[s.portfolio1, s.portfolio2, s.portfolio3, s.portfolio4, s.portfolio5]
                        .filter(Boolean)
                        .join(', ') || '—'}
                    </td>
                    <td className="py-3 px-3 font-bold">{ielts ? ielts.overall : '—'}</td>
                    <td className="py-3 px-3 font-bold">
                      {tbat ? `TBAT ${tbat.overall}` : cuaat ? `CU-AAT ${cuaat.overall}` : '—'}
                    </td>
                    <td className="py-3 px-3 font-extrabold text-[#7A182B]">
                      {calculateStudentProgressPct(s)}%
                    </td>
                    <td className="py-3 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => onOpenConsult(s)}
                        className="px-2.5 py-1 rounded-full bg-[#7A182B] text-white font-semibold cursor-pointer"
                      >
                        + Consult
                      </button>
                      <button
                        onClick={() => onOpenStudent(s.id)}
                        className="px-2.5 py-1 rounded-full border border-[#DFD5D7] text-[#121214] font-semibold cursor-pointer"
                      >
                        Profile
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
