import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AnnouncementRecord, StudentRecord } from '../../types';
import {
  formatDateDisplay,
  getDaysDiff,
  getFormattedTodayHeader,
  isOverdue,
  isThisWeek,
} from '../../utils/dates';
import { getStudentFullName } from '../../utils/progress';

interface KpiStats {
  total: number;
  onPlan: number;
  concern: number;
  urgent: number;
  thisWeek: number;
  overdue: number;
  monthlySent: number;
}

interface HomeViewProps {
  kpiStats: KpiStats;
  students: StudentRecord[];
  announcements: AnnouncementRecord[];
  adminDisplayName: string;
  onOpenPostModal: () => void;
  onDeleteAnnouncement: (id: string) => void;
  onOpenStudent: (id: string) => void;
  onOpenConsult: (student: StudentRecord) => void;
  onNavigateTab: (tab: string, statusFilter?: string) => void;
}

export function HomeView({
  kpiStats,
  students,
  announcements,
  adminDisplayName,
  onOpenPostModal,
  onDeleteAnnouncement,
  onOpenStudent,
  onOpenConsult,
  onNavigateTab,
}: HomeViewProps) {
  const upcomingThisWeek = students.filter((s) => isThisWeek(s.nextApptDate));
  const overdueStudents = students.filter((s) => isOverdue(s.nextApptDate));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214]">
            Welcome back, {adminDisplayName || 'PGak'}
          </h1>
          <p className="text-xs text-stone-500 mt-1">{getFormattedTodayHeader()}</p>
        </div>

        <button
          onClick={onOpenPostModal}
          className="bg-[#121214] hover:bg-stone-800 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-sm flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-rose-300" />
          <span>Create Announcement</span>
        </button>
      </div>

      {/* Hero Banner + Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-gradient-to-br from-[#18181B] via-[#3B0B15] to-[#7A182B] text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col justify-between relative overflow-hidden">
          <div className="max-w-lg space-y-3 relative z-10">
            <span className="inline-block px-3 py-1 rounded-full bg-white/10 text-rose-200 text-[11px] font-bold uppercase tracking-wider">
              A-list Admission Consultation
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              A-List Care for Every Step
            </h2>
            <p className="text-xs sm:text-sm text-rose-100/90 leading-relaxed">
              Experience tailored, high-touch admissions guidance crafted to elevate each candidate into premier medical, dental, and health-science faculties with confidence.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-6 relative z-10">
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3.5 border border-white/10">
              <div className="text-xs font-extrabold text-rose-200">Students</div>
              <div className="text-[11px] text-white/85 mt-1">
                Clear visibility on Plan A, B & C admission targets
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3.5 border border-white/10">
              <div className="text-xs font-extrabold text-rose-200">Parents</div>
              <div className="text-[11px] text-white/85 mt-1">
                Structured monthly PDF progress summaries
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-3.5 border border-white/10">
              <div className="text-xs font-extrabold text-rose-200">Advisors</div>
              <div className="text-[11px] text-white/85 mt-1">
                Early alerts for exam retakes & overdue sessions
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-[#E5DCDE] p-6 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-extrabold text-base text-[#121214]">Announcements</h3>
              <span className="text-[11px] font-semibold text-stone-400">
                {announcements.length} notices
              </span>
            </div>

            {announcements.length === 0 ? (
              <div className="text-xs text-stone-400 py-8 text-center">No announcements yet.</div>
            ) : (
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="p-3.5 rounded-2xl bg-[#FAF8F8] border border-[#EDE5E7] space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-[#121214]">{ann.title}</span>
                      <div className="flex items-center gap-1.5">
                        {ann.isNew && (
                          <span className="px-2 py-0.5 rounded-full bg-[#7A182B] text-white text-[10px] font-bold">
                            New
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteAnnouncement(ann.id)}
                          className="text-stone-400 hover:text-[#7A182B] cursor-pointer"
                          title="Delete announcement"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-stone-600 leading-relaxed">{ann.body}</p>
                    <div className="text-[10px] text-stone-400 pt-0.5">
                      {ann.date} · {ann.author}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Quick Action KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => onNavigateTab('students', 'this_week')}
          className="bg-white rounded-2xl border border-[#E5DCDE] hover:border-[#7A182B] p-5 shadow-2xs cursor-pointer transition"
        >
          <div className="text-3xl font-extrabold text-[#121214]">{kpiStats.thisWeek}</div>
          <div className="text-xs font-semibold text-stone-500 mt-1">Appointments This Week</div>
        </div>

        <div
          onClick={() => onNavigateTab('students', 'overdue')}
          className="bg-white rounded-2xl border border-[#E5DCDE] hover:border-[#7A182B] p-5 shadow-2xs cursor-pointer transition"
        >
          <div className="text-3xl font-extrabold text-[#7A182B]">{kpiStats.overdue}</div>
          <div className="text-xs font-semibold text-stone-500 mt-1">Overdue Appointments</div>
        </div>

        <div
          onClick={() => onNavigateTab('students', 'urgent')}
          className="bg-white rounded-2xl border border-[#E5DCDE] hover:border-[#7A182B] p-5 shadow-2xs cursor-pointer transition"
        >
          <div className="text-3xl font-extrabold text-[#7A182B]">{kpiStats.urgent}</div>
          <div className="text-xs font-semibold text-stone-500 mt-1">Urgent Care Students</div>
        </div>

        <div
          onClick={() => onNavigateTab('monthly')}
          className="bg-white rounded-2xl border border-[#E5DCDE] hover:border-[#7A182B] p-5 shadow-2xs cursor-pointer transition"
        >
          <div className="text-3xl font-extrabold text-[#121214]">
            {kpiStats.monthlySent}/{kpiStats.total}
          </div>
          <div className="text-xs font-semibold text-stone-500 mt-1">Monthly Progress Sent</div>
        </div>
      </div>

      {/* Upcoming & Overdue Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-sm text-[#121214]">
              Upcoming Appointments ({upcomingThisWeek.length})
            </h3>
          </div>
          {upcomingThisWeek.length === 0 ? (
            <div className="text-xs text-stone-400 py-6 text-center">No upcoming sessions this week.</div>
          ) : (
            <div className="space-y-2.5">
              {upcomingThisWeek.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl bg-[#FAF8F8] border border-[#EDE5E7] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onOpenStudent(s.id)}>
                    <span className="text-xl">{s.avatar}</span>
                    <div>
                      <div className="font-bold text-xs text-[#121214] hover:text-[#7A182B]">
                        {s.nickname} ({getStudentFullName(s)})
                      </div>
                      <div className="text-[11px] text-stone-500">
                        {formatDateDisplay(s.nextApptDate)} · {s.nextApptTime}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenConsult(s)}
                    className="bg-[#7A182B] hover:bg-[#5E1120] text-white text-[11px] font-semibold px-3 py-1.5 rounded-full cursor-pointer"
                  >
                    + Consult
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#E5DCDE] p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-extrabold text-sm text-[#7A182B]">
              Overdue Follow-Ups ({overdueStudents.length})
            </h3>
          </div>
          {overdueStudents.length === 0 ? (
            <div className="text-xs text-stone-400 py-6 text-center">All follow-up sessions are on schedule.</div>
          ) : (
            <div className="space-y-2.5">
              {overdueStudents.map((s) => (
                <div
                  key={s.id}
                  className="p-3 rounded-xl bg-[#FDF2F4] border border-[#F3C6CF] flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => onOpenStudent(s.id)}>
                    <span className="text-xl">{s.avatar}</span>
                    <div>
                      <div className="font-bold text-xs text-[#121214] hover:text-[#7A182B]">
                        {s.nickname} ({getStudentFullName(s)})
                      </div>
                      <div className="text-[11px] text-[#7A182B] font-medium">
                        Due {formatDateDisplay(s.nextApptDate)} ({getDaysDiff(s.nextApptDate)} days overdue)
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onOpenConsult(s)}
                    className="bg-[#121214] hover:bg-stone-800 text-white text-[11px] font-semibold px-3 py-1.5 rounded-full cursor-pointer"
                  >
                    + Consult
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
