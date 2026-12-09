import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, CheckCircle2, LogOut, Plus, X } from 'lucide-react';
import { LoginScreen } from './components/auth/LoginScreen';
import { AddAcademicModal } from './components/modals/AddAcademicModal';
import { AddActivityModal } from './components/modals/AddActivityModal';
import { AddExamModal } from './components/modals/AddExamModal';
import { AddStudentModal } from './components/modals/AddStudentModal';
import { ConsultModal, ConsultSavePayload } from './components/modals/ConsultModal';
import { CreatePostModal } from './components/modals/CreatePostModal';
import { MonthlyPdfModal } from './components/modals/MonthlyPdfModal';
import { CohortResultsView } from './components/views/CohortResultsView';
import { DashboardView } from './components/views/DashboardView';
import { DeletedBinView } from './components/views/DeletedBinView';
import { HomeView } from './components/views/HomeView';
import { MonthlyProgressView } from './components/views/MonthlyProgressView';
import { SettingsView } from './components/views/SettingsView';
import { StudentDetailView } from './components/views/StudentDetailView';
import { StudentsOverviewView } from './components/views/StudentsOverviewView';
import { api } from './lib/api';
import {
  DEFAULT_PROGRAMME_A_DETAILS,
  DEFAULT_PROGRAMME_A_PROJECT,
  DEFAULT_PROGRAMME_C_DETAILS,
} from './lib/constants';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import {
  AnnouncementRecord,
  AuthUserProfile,
  PortalUser,
  StudentRecord,
} from './types';
import {
  formatDateDisplay,
  getCurrentMonthYear,
  isOverdue,
  isThisWeek,
} from './utils/dates';
import {
  calculateStudentProgressPct,
  getStudentFullName,
  normaliseProgrammeAProjects,
} from './utils/progress';

export default function App() {
  const [authLoading, setAuthLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<AuthUserProfile | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<string>('students');
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [profileSubTab, setProfileSubTab] = useState<string>('progress');

  // Server-persisted data
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [binStudents, setBinStudents] = useState<StudentRecord[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);
  const [portalUsers, setPortalUsers] = useState<PortalUser[]>([]);

  // Overview Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCycle, setFilterCycle] = useState('ALL');
  const [filterProgramme, setFilterProgramme] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('nickname');
  const [showExited, setShowExited] = useState(false);
  const [studentsViewMode, setStudentsViewMode] = useState<'cards' | 'table'>('cards');

  // Cohort & Monthly Filters
  const [selectedDashboardCohort, setSelectedDashboardCohort] = useState('TCAS 70');
  const [selectedResultsCohort, setSelectedResultsCohort] = useState('TCAS 70');
  const currentMonthYear = useMemo(() => getCurrentMonthYear(), []);
  const [monthlyMonth, setMonthlyMonth] = useState(currentMonthYear.month);
  const [monthlyYear, setMonthlyYear] = useState(currentMonthYear.year);

  // Modals & UI feedback
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [consultModalStudent, setConsultModalStudent] = useState<StudentRecord | null>(null);
  const [showAddActivityModal, setShowAddActivityModal] = useState(false);
  const [showAddAcademicModal, setShowAddAcademicModal] = useState(false);
  const [showAddExamModal, setShowAddExamModal] = useState(false);
  const [defaultExamType, setDefaultExamType] = useState('IELTS');
  const [showPostModal, setShowPostModal] = useState(false);
  const [pdfPreviewStudent, setPdfPreviewStudent] = useState<StudentRecord | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const isAdmin = currentUser?.role === 'admin';
  const linkedStudentId = currentUser?.linkedStudentId || null;
  const canEditPortfolio = currentUser?.role === 'editor' || isAdmin;

  const triggerToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3400);
  }, []);

  const loadPortalData = useCallback(async (user: AuthUserProfile) => {
    setDataLoading(true);
    try {
      const studentsRes = await api.listStudents();
      setStudents(studentsRes.students || []);

      if (user.role === 'admin') {
        const [binRes, annRes, usersRes] = await Promise.all([
          api.listBin(),
          api.listAnnouncements(),
          api.listUsers(),
        ]);
        setBinStudents(binRes.students || []);
        setAnnouncements(annRes.announcements || []);
        setPortalUsers(usersRes.users || []);
      } else {
        setBinStudents([]);
        setAnnouncements([]);
        setPortalUsers([]);
        if (user.linkedStudentId) {
          setSelectedStudentId(user.linkedStudentId);
          setActiveTab('students');
          setProfileSubTab('progress');
        }
        const linked = (studentsRes.students || [])[0];
        if (linked?.cycle) {
          setSelectedResultsCohort(linked.cycle);
        }
      }
    } catch (err) {
      triggerToast(`Error loading data: ${(err as Error).message}`);
    } finally {
      setDataLoading(false);
    }
  }, [triggerToast]);

  const hydrateSession = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setCurrentUser(null);
      setAuthLoading(false);
      return;
    }

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }

      const { user } = await api.getMe();
      setCurrentUser(user);
      setAuthLoading(false);
      await loadPortalData(user);
    } catch {
      await supabase.auth.signOut();
      setCurrentUser(null);
      setAuthLoading(false);
    }
  }, [loadPortalData]);

  useEffect(() => {
    hydrateSession();

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
        setStudents([]);
        setBinStudents([]);
        setAnnouncements([]);
        setPortalUsers([]);
        setSelectedStudentId(null);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [hydrateSession]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    setSelectedStudentId(null);
    setShowNotifications(false);
  };

  const selectedStudent = useMemo(() => {
    if (!selectedStudentId) return null;
    return students.find((s) => s.id === selectedStudentId) || null;
  }, [students, selectedStudentId]);

  const activeStudents = useMemo(
    () => students.filter((s) => !s.exited),
    [students]
  );

  const kpiStats = useMemo(() => {
    const total = activeStudents.length;
    const onPlan = activeStudents.filter((s) => s.status === 'on_plan').length;
    const concern = activeStudents.filter((s) => s.status === 'concern').length;
    const urgent = activeStudents.filter((s) => s.status === 'urgent').length;
    const thisWeek = activeStudents.filter((s) => isThisWeek(s.nextApptDate)).length;
    const overdue = activeStudents.filter((s) => isOverdue(s.nextApptDate)).length;
    const monthlySent = activeStudents.filter((s) => s.monthlySent).length;
    return { total, onPlan, concern, urgent, thisWeek, overdue, monthlySent };
  }, [activeStudents]);

  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => (showExited ? true : !s.exited))
      .filter((s) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        return (
          (s.nickname || '').toLowerCase().includes(q) ||
          (s.firstName || '').toLowerCase().includes(q) ||
          (s.familyName || '').toLowerCase().includes(q) ||
          (s.school || '').toLowerCase().includes(q) ||
          (s.id || '').toLowerCase().includes(q)
        );
      })
      .filter((s) => (filterCycle === 'ALL' ? true : s.cycle === filterCycle))
      .filter((s) =>
        filterProgramme === 'ALL' ? true : (s.programmesEnrolled || []).includes(filterProgramme)
      )
      .filter((s) => {
        if (filterStatus === 'ALL') return true;
        if (filterStatus === 'this_week') return isThisWeek(s.nextApptDate);
        if (filterStatus === 'overdue') return isOverdue(s.nextApptDate);
        return s.status === filterStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'nickname') return (a.nickname || '').localeCompare(b.nickname || '');
        if (sortBy === 'firstName') return (a.firstName || '').localeCompare(b.firstName || '');
        if (sortBy === 'progress') return calculateStudentProgressPct(b) - calculateStudentProgressPct(a);
        if (sortBy === 'nextAppt') {
          if (!a.nextApptDate) return 1;
          if (!b.nextApptDate) return -1;
          return a.nextApptDate.localeCompare(b.nextApptDate);
        }
        return 0;
      });
  }, [students, showExited, searchQuery, filterCycle, filterProgramme, filterStatus, sortBy]);

  const pendingPatchesRef = useRef<Record<string, Partial<StudentRecord>>>({});
  const patchTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const flushStudentPatch = useCallback(
    async (id: string) => {
      const mergedPatch = pendingPatchesRef.current[id];
      delete pendingPatchesRef.current[id];
      delete patchTimersRef.current[id];
      if (!mergedPatch || Object.keys(mergedPatch).length === 0) return;

      try {
        const { student: updated } = await api.updateStudent(id, mergedPatch);
        setStudents((prev) =>
          prev.map((s) =>
            s.id === id ? { ...updated, ...(pendingPatchesRef.current[id] || {}) } : s
          )
        );
      } catch (err) {
        triggerToast(`Save failed: ${(err as Error).message}`);
        try {
          const { student: fresh } = await api.getStudent(id);
          setStudents((prev) => prev.map((s) => (s.id === id ? fresh : s)));
        } catch {
          // ignore reload failure
        }
      }
    },
    [triggerToast]
  );

  const handleUpdateStudent = useCallback(
    (id: string, patch: Partial<StudentRecord>) => {
      setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
      pendingPatchesRef.current[id] = {
        ...(pendingPatchesRef.current[id] || {}),
        ...patch,
      };

      if (patchTimersRef.current[id]) {
        clearTimeout(patchTimersRef.current[id]);
      }

      patchTimersRef.current[id] = setTimeout(() => {
        void flushStudentPatch(id);
      }, 400);
    },
    [flushStudentPatch]
  );

  const handleCreateStudent = async (payload: Partial<StudentRecord>) => {
    try {
      const { student: created } = await api.createStudent(payload);
      setStudents((prev) => [created, ...prev]);
      setShowAddStudentModal(false);
      setSelectedStudentId(created.id);
      setProfileSubTab('progress');
      triggerToast(`Added "${created.nickname}" to A-list Admission Consultation`);
    } catch (err) {
      triggerToast(`Could not create student: ${(err as Error).message}`);
    }
  };

  const handleSoftDeleteStudent = async (id: string) => {
    if (!isAdmin) return;
    const target = students.find((s) => s.id === id);
    try {
      const { student: deleted } = await api.softDeleteStudent(id);
      setStudents((prev) => prev.filter((s) => s.id !== id));
      setBinStudents((prev) => [deleted, ...prev]);
      if (selectedStudentId === id) setSelectedStudentId(null);
      triggerToast(`Moved "${target?.nickname || 'Student'}" to 30-Day Bin`);
    } catch (err) {
      triggerToast(`Delete failed: ${(err as Error).message}`);
    }
  };

  const handleRestoreFromBin = async (id: string) => {
    try {
      const { student: restored } = await api.restoreStudent(id);
      setBinStudents((prev) => prev.filter((s) => s.id !== id));
      setStudents((prev) => [restored, ...prev]);
      triggerToast(`Restored "${restored.nickname}" from Bin`);
    } catch (err) {
      triggerToast(`Restore failed: ${(err as Error).message}`);
    }
  };

  const handlePermanentDelete = async (id: string) => {
    if (!window.confirm('Permanently delete this student profile and all uploaded files?')) return;
    try {
      await api.permanentlyDeleteStudent(id);
      setBinStudents((prev) => prev.filter((s) => s.id !== id));
      triggerToast('Student profile permanently deleted');
    } catch (err) {
      triggerToast(`Permanent delete failed: ${(err as Error).message}`);
    }
  };

  const handleEmptyBin = async () => {
    if (!window.confirm('Permanently delete ALL profiles in the Bin? This cannot be undone.')) return;
    try {
      await api.emptyBin();
      setBinStudents([]);
      triggerToast('Emptied Bin permanently');
    } catch (err) {
      triggerToast(`Failed to empty bin: ${(err as Error).message}`);
    }
  };

  const handleSaveConsult = async (payload: ConsultSavePayload) => {
    if (!consultModalStudent) return;
    const prev = consultModalStudent;
    const {
      consultEntry,
      relevantProgramme,
      newStatus,
      nextApptDate,
      nextApptTime,
      progAProjectId,
      progAProgressPct,
      progCDetailsPayload,
    } = payload;

    const nextProgrammes = Array.from(
      new Set([...(prev.programmesEnrolled || []), relevantProgramme])
    );

    let nextProgrammeADetails = prev.programmeADetails || DEFAULT_PROGRAMME_A_DETAILS;
    let nextProgrammeCDetails = {
      ...DEFAULT_PROGRAMME_C_DETAILS,
      ...(prev.programmeCDetails || {}),
    };
    let nextProgrammeBConsults = Array.isArray(prev.programmeBConsults)
      ? prev.programmeBConsults
      : [];

    if (relevantProgramme === 'Programme A') {
      const projectsList = normaliseProgrammeAProjects(nextProgrammeADetails);
      const targetIdx = Math.max(
        0,
        projectsList.findIndex((p) => p.id === progAProjectId)
      );
      const targetProj = projectsList[targetIdx] || {
        ...DEFAULT_PROGRAMME_A_PROJECT,
        id: 'proj-1',
      };
      const nextPct =
        typeof progAProgressPct === 'number' ? progAProgressPct : targetProj.progressPct ?? 0;
      const noteText = [
        consultEntry.topic ? `${consultEntry.topic}:` : '',
        consultEntry.summary,
        consultEntry.nextSteps ? `Next steps: ${consultEntry.nextSteps}` : '',
      ]
        .filter(Boolean)
        .join(' ');
      const paUpdate = {
        id: `pa-upd-${Date.now()}`,
        date: consultEntry.date,
        progressPct: nextPct,
        note: noteText,
      };
      nextProgrammeADetails = {
        projects: projectsList.map((p, idx) =>
          idx === targetIdx
            ? {
                ...p,
                progressPct: nextPct,
                isFinished: nextPct === 100 ? true : p.isFinished,
                lastMeetingDate: consultEntry.date,
                latestUpdate: noteText,
                progressUpdates: [paUpdate, ...(p.progressUpdates || [])],
              }
            : p
        ),
      };
    } else if (relevantProgramme === 'Programme C') {
      const descVal = progCDetailsPayload?.meetingActivities ?? consultEntry.summary ?? '';
      const strVal = progCDetailsPayload?.strengths ?? '';
      const impVal = progCDetailsPayload?.areasOfImprovement ?? '';
      const nextMeetVal = progCDetailsPayload?.nextMeetingDate ?? nextApptDate ?? '';

      const sessionItem = {
        id: `pc-sess-${Date.now()}`,
        date: consultEntry.date,
        nextMeetingDate: nextMeetVal,
        topic: consultEntry.topic,
        meetingActivities: descVal,
        strengths: strVal,
        areasOfImprovement: impVal,
      };
      nextProgrammeCDetails = {
        ...nextProgrammeCDetails,
        meetingDate: consultEntry.date,
        nextMeetingDate: nextMeetVal || nextProgrammeCDetails.nextMeetingDate,
        meetingActivities: descVal || nextProgrammeCDetails.meetingActivities,
        strengths: strVal || nextProgrammeCDetails.strengths,
        areasOfImprovement: impVal || nextProgrammeCDetails.areasOfImprovement,
        sessionHistory: [sessionItem, ...(nextProgrammeCDetails.sessionHistory || [])],
      };
    } else {
      nextProgrammeBConsults = [consultEntry, ...nextProgrammeBConsults];
    }

    await handleUpdateStudent(prev.id, {
      programmesEnrolled: nextProgrammes,
      programmeADetails: nextProgrammeADetails,
      programmeBConsults: nextProgrammeBConsults,
      programmeCDetails: nextProgrammeCDetails,
      status: newStatus,
      nextApptDate: nextApptDate || prev.nextApptDate,
      nextApptTime: nextApptTime || prev.nextApptTime,
      consults: [{ ...consultEntry, programme: relevantProgramme }, ...(prev.consults || [])],
    });
    setConsultModalStudent(null);
    triggerToast(`Consultation logged & added to ${relevantProgramme}`);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAF8F8] flex items-center justify-center text-xs font-semibold text-stone-500">
        Loading A-list Admission Consultation Portal...
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onSignedIn={hydrateSession} />;
  }

  return (
    <div className="min-h-screen bg-[#FAF8F8] text-[#141416] font-sans selection:bg-[#7A182B] selection:text-white">
      {/* Top Utility Strip */}
      <div className="bg-[#121214] text-white text-xs py-1.5 px-4 sm:px-8 flex flex-wrap items-center justify-between gap-2 border-b border-[#7A182B]/40">
        <div className="flex items-center gap-2 font-medium">
          <span className="inline-flex items-center justify-center w-4 h-4 rounded bg-[#7A182B] text-white font-bold text-[11px]">
            +
          </span>
          <span className="font-semibold tracking-wide">A-list Admission Consultation</span>
          <span className="text-stone-500">·</span>
          <span className="text-stone-300">Student Progress & Admissions Consulting System</span>
        </div>
        <div className="text-stone-300 hidden sm:block font-medium">
          {isAdmin
            ? 'Administrator Portal'
            : `${currentUser.accountType === 'parent' ? 'Parent' : 'Student'} · ${
                currentUser.role === 'editor' ? 'Editor Access' : 'Viewer Access (Read-Only)'
              }`}
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="bg-white border-b border-[#E8E0E2] sticky top-0 z-30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3">
          <div
            onClick={() => {
              if (isAdmin) {
                setSelectedStudentId(null);
                setActiveTab('home');
              } else if (linkedStudentId) {
                setSelectedStudentId(linkedStudentId);
                setActiveTab('students');
              }
            }}
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#7A182B] to-[#4A0D19] flex items-center justify-center text-white shadow-sm">
              <Plus className="w-6 h-6 stroke-[3]" />
            </div>
            <div className="leading-tight">
              <div className="font-extrabold text-[#121214] text-sm sm:text-base tracking-tight">
                A-LIST ADMISSION
              </div>
              <div className="text-[10px] font-bold text-[#7A182B] tracking-widest uppercase">
                CONSULTATION
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center bg-[#F4EFEF] p-1 rounded-full border border-[#E5DCDE]">
            {(isAdmin
              ? [
                  { id: 'home', label: 'Home' },
                  { id: 'students', label: 'Students Overview' },
                  { id: 'dashboard', label: 'Dashboard' },
                  { id: 'monthly', label: 'Monthly Progress' },
                  { id: 'results', label: 'Cohort Results' },
                  { id: 'bin', label: `Bin (${binStudents.length})` },
                  { id: 'settings', label: 'Settings' },
                ]
              : [
                  { id: 'students', label: 'My Profile' },
                  { id: 'results', label: 'Anonymous Cohort Results' },
                ]
            ).map((tab) => {
              const isActive = isAdmin
                ? !selectedStudentId && activeTab === tab.id
                : (tab.id === 'students' && (activeTab === 'students' || Boolean(selectedStudentId))) ||
                  (tab.id === 'results' && !selectedStudentId && activeTab === 'results');
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (!isAdmin && tab.id === 'students' && linkedStudentId) {
                      setSelectedStudentId(linkedStudentId);
                      setActiveTab('students');
                    } else {
                      setSelectedStudentId(null);
                      setActiveTab(tab.id);
                    }
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs xl:text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#121214] text-white font-semibold shadow-sm'
                      : 'text-stone-600 hover:text-[#121214]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {isAdmin && (
              <button
                onClick={() => setShowAddStudentModal(true)}
                className="bg-[#7A182B] hover:bg-[#5E1120] text-white text-sm font-semibold px-4 py-2 rounded-full shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Student</span>
              </button>
            )}

            {isAdmin && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications((prev) => !prev)}
                  className="w-9 h-9 rounded-full border border-[#E5DCDE] bg-white hover:bg-[#FAF6F7] flex items-center justify-center relative text-stone-700 cursor-pointer"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4 text-[#7A182B] fill-[#7A182B]" />
                  {kpiStats.overdue + kpiStats.urgent > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#121214] text-white text-[10px] font-bold flex items-center justify-center">
                      {kpiStats.overdue + kpiStats.urgent}
                    </span>
                  )}
                </button>
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#E5DCDE] p-4 z-50">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-stone-100">
                      <span className="font-bold text-sm text-[#121214]">Priority Alerts</span>
                      <button
                        onClick={() => setShowNotifications(false)}
                        className="text-stone-400 hover:text-stone-600 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                      {activeStudents.filter((s) => isOverdue(s.nextApptDate) || s.status === 'urgent')
                        .length === 0 ? (
                        <div className="text-stone-400 py-4 text-center">No urgent alerts at the moment.</div>
                      ) : (
                        activeStudents
                          .filter((s) => isOverdue(s.nextApptDate) || s.status === 'urgent')
                          .map((s) => (
                            <div
                              key={s.id}
                              onClick={() => {
                                setSelectedStudentId(s.id);
                                setProfileSubTab('progress');
                                setShowNotifications(false);
                              }}
                              className="p-2.5 rounded-xl bg-[#FAF8F8] hover:bg-[#FDF2F4] border border-[#E5DCDE] cursor-pointer transition"
                            >
                              <div className="font-bold text-[#121214]">
                                {s.avatar} {s.nickname} ({getStudentFullName(s)})
                              </div>
                              <div className="text-[#7A182B] font-medium mt-0.5">
                                {s.status === 'urgent'
                                  ? 'Urgent care status active'
                                  : `Appointment overdue (${formatDateDisplay(s.nextApptDate)})`}
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="hidden md:flex items-center gap-2 pl-2 pr-2 py-1 rounded-full border border-[#E5DCDE] bg-white">
              <div className="w-7 h-7 rounded-full bg-[#121214] text-white font-bold text-xs flex items-center justify-center">
                {(currentUser.displayName || 'AD').slice(0, 2).toUpperCase()}
              </div>
              <div className="leading-tight text-left pr-1">
                <div className="text-xs font-semibold text-[#121214] max-w-[120px] truncate">
                  {currentUser.displayName}
                </div>
                <div className="text-[10px] text-[#7A182B] font-medium max-w-[135px] truncate">
                  {isAdmin ? 'Admin' : `${currentUser.accountType} · ${currentUser.role}`}
                </div>
              </div>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="ml-1 px-2.5 py-1 rounded-full bg-[#FAF8F8] hover:bg-[#FDF2F4] text-stone-700 hover:text-[#7A182B] border border-[#E5DCDE] text-[11px] font-semibold flex items-center gap-1 transition cursor-pointer"
              >
                <LogOut className="w-3 h-3" />
                <span>Sign Out</span>
              </button>
            </div>

            <button
              onClick={handleSignOut}
              title="Sign Out"
              className="md:hidden w-9 h-9 rounded-full border border-[#E5DCDE] bg-white hover:bg-[#FDF2F4] flex items-center justify-center text-[#7A182B] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="flex lg:hidden overflow-x-auto px-4 py-2 gap-1.5 border-t border-stone-100 bg-white">
          {(isAdmin
            ? [
                { id: 'home', label: 'Home' },
                { id: 'students', label: 'Students Overview' },
                { id: 'dashboard', label: 'Dashboard' },
                { id: 'monthly', label: 'Monthly Progress' },
                { id: 'results', label: 'Cohort Results' },
                { id: 'bin', label: `Bin (${binStudents.length})` },
                { id: 'settings', label: 'Settings' },
              ]
            : [
                { id: 'students', label: 'My Profile' },
                { id: 'results', label: 'Anonymous Cohort Results' },
              ]
          ).map((tab) => {
            const isActive = isAdmin
              ? !selectedStudentId && activeTab === tab.id
              : (tab.id === 'students' && (activeTab === 'students' || Boolean(selectedStudentId))) ||
                (tab.id === 'results' && !selectedStudentId && activeTab === 'results');
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (!isAdmin && tab.id === 'students' && linkedStudentId) {
                    setSelectedStudentId(linkedStudentId);
                    setActiveTab('students');
                  } else {
                    setSelectedStudentId(null);
                    setActiveTab(tab.id);
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                  isActive ? 'bg-[#121214] text-white' : 'text-stone-600 bg-stone-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#121214] border border-[#7A182B] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-[#D9536F]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
        {dataLoading && students.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E5DCDE] p-12 text-center text-xs text-stone-500">
            Loading portal records...
          </div>
        ) : selectedStudent ? (
          <StudentDetailView
            student={selectedStudent}
            isAdmin={isAdmin}
            canEditPortfolio={canEditPortfolio}
            subTab={profileSubTab}
            setSubTab={setProfileSubTab}
            onBack={() => {
              if (isAdmin) setSelectedStudentId(null);
            }}
            onSoftDelete={() => handleSoftDeleteStudent(selectedStudent.id)}
            onUpdateStudent={(patch) => handleUpdateStudent(selectedStudent.id, patch)}
            onOpenConsultModal={() => setConsultModalStudent(selectedStudent)}
            onOpenAddActivityModal={() => setShowAddActivityModal(true)}
            onOpenAddAcademicModal={() => setShowAddAcademicModal(true)}
            onOpenAddExamModal={(examType) => {
              setDefaultExamType(examType || 'IELTS');
              setShowAddExamModal(true);
            }}
            onOpenPdfPreview={() => setPdfPreviewStudent(selectedStudent)}
            triggerToast={triggerToast}
          />
        ) : (
          <>
            {isAdmin && activeTab === 'home' && (
              <HomeView
                kpiStats={kpiStats}
                students={activeStudents}
                announcements={announcements}
                adminDisplayName={currentUser.displayName}
                onOpenPostModal={() => setShowPostModal(true)}
                onDeleteAnnouncement={async (id) => {
                  try {
                    await api.deleteAnnouncement(id);
                    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
                    triggerToast('Announcement deleted');
                  } catch (err) {
                    triggerToast((err as Error).message);
                  }
                }}
                onOpenStudent={(id) => {
                  setSelectedStudentId(id);
                  setProfileSubTab('progress');
                }}
                onOpenConsult={(s) => setConsultModalStudent(s)}
                onNavigateTab={(tab, statusFilter) => {
                  if (statusFilter) setFilterStatus(statusFilter);
                  setActiveTab(tab);
                }}
              />
            )}

            {activeTab === 'students' && (
              <StudentsOverviewView
                isAdmin={isAdmin}
                kpiStats={kpiStats}
                filteredStudents={filteredStudents}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filterCycle={filterCycle}
                setFilterCycle={setFilterCycle}
                filterProgramme={filterProgramme}
                setFilterProgramme={setFilterProgramme}
                filterStatus={filterStatus}
                setFilterStatus={setFilterStatus}
                sortBy={sortBy}
                setSortBy={setSortBy}
                showExited={showExited}
                setShowExited={setShowExited}
                viewMode={studentsViewMode}
                setViewMode={setStudentsViewMode}
                onOpenStudent={(id) => {
                  setSelectedStudentId(id);
                  setProfileSubTab('progress');
                }}
                onOpenConsult={(s) => setConsultModalStudent(s)}
                onSoftDeleteStudent={handleSoftDeleteStudent}
              />
            )}

            {isAdmin && activeTab === 'dashboard' && (
              <DashboardView
                students={activeStudents}
                selectedCohort={selectedDashboardCohort}
                setSelectedCohort={setSelectedDashboardCohort}
                onOpenStudent={(id) => {
                  setSelectedStudentId(id);
                  setProfileSubTab('progress');
                }}
              />
            )}

            {isAdmin && activeTab === 'monthly' && (
              <MonthlyProgressView
                students={activeStudents}
                month={monthlyMonth}
                setMonth={setMonthlyMonth}
                year={monthlyYear}
                setYear={setMonthlyYear}
                onUpdateStudent={handleUpdateStudent}
                onOpenPdfPreview={(s) => setPdfPreviewStudent(s)}
                triggerToast={triggerToast}
              />
            )}

            {activeTab === 'results' && (
              <CohortResultsView
                isAdmin={isAdmin}
                selectedCohort={selectedResultsCohort}
                setSelectedCohort={setSelectedResultsCohort}
                onUpdateStudent={handleUpdateStudent}
                onOpenStudent={(id) => {
                  if (!isAdmin) return;
                  setSelectedStudentId(id);
                  setProfileSubTab('progress');
                }}
                triggerToast={triggerToast}
              />
            )}

            {isAdmin && activeTab === 'bin' && (
              <DeletedBinView
                binStudents={binStudents}
                onRestore={handleRestoreFromBin}
                onDeleteNow={handlePermanentDelete}
                onEmptyBin={handleEmptyBin}
              />
            )}

            {isAdmin && activeTab === 'settings' && (
              <SettingsView
                currentUser={currentUser}
                students={students}
                portalUsers={portalUsers}
                onRefreshUsers={async () => {
                  const res = await api.listUsers();
                  setPortalUsers(res.users || []);
                }}
                onRefreshStudents={async () => {
                  const res = await api.listStudents();
                  setStudents(res.students || []);
                }}
                onUpdateDisplayName={async (name) => {
                  const res = await api.updateMe(name);
                  setCurrentUser(res.user);
                }}
                onSignOut={handleSignOut}
                triggerToast={triggerToast}
              />
            )}
          </>
        )}
      </main>

      {/* Modals */}
      {isAdmin && showAddStudentModal && (
        <AddStudentModal
          onClose={() => setShowAddStudentModal(false)}
          onAdd={handleCreateStudent}
        />
      )}

      {isAdmin && consultModalStudent && (
        <ConsultModal
          student={consultModalStudent}
          onClose={() => setConsultModalStudent(null)}
          onSave={handleSaveConsult}
        />
      )}

      {showAddActivityModal && selectedStudent && canEditPortfolio && (
        <AddActivityModal
          studentId={selectedStudent.id}
          onClose={() => setShowAddActivityModal(false)}
          onAdd={(activity) => {
            handleUpdateStudent(selectedStudent.id, {
              activities: [activity, ...(selectedStudent.activities || [])],
            });
            setShowAddActivityModal(false);
            triggerToast('Activity added to student portfolio');
          }}
        />
      )}

      {showAddAcademicModal && selectedStudent && canEditPortfolio && (
        <AddAcademicModal
          onClose={() => setShowAddAcademicModal(false)}
          onAdd={(record) => {
            handleUpdateStudent(selectedStudent.id, {
              academicRecords: [record, ...(selectedStudent.academicRecords || [])],
            });
            setShowAddAcademicModal(false);
            triggerToast('Academic record saved');
          }}
        />
      )}

      {showAddExamModal && selectedStudent && canEditPortfolio && (
        <AddExamModal
          studentId={selectedStudent.id}
          defaultExam={defaultExamType}
          onClose={() => setShowAddExamModal(false)}
          onAdd={(examRecord) => {
            handleUpdateStudent(selectedStudent.id, {
              examResults: [examRecord, ...(selectedStudent.examResults || [])],
            });
            setShowAddExamModal(false);
            triggerToast(`${examRecord.exam} score record saved`);
          }}
        />
      )}

      {isAdmin && showPostModal && (
        <CreatePostModal
          onClose={() => setShowPostModal(false)}
          onPost={async (payload) => {
            try {
              const { announcement } = await api.createAnnouncement(payload);
              setAnnouncements((prev) => [announcement, ...prev]);
              setShowPostModal(false);
              triggerToast('Announcement published');
            } catch (err) {
              triggerToast((err as Error).message);
            }
          }}
        />
      )}

      {pdfPreviewStudent && (
        <MonthlyPdfModal
          student={pdfPreviewStudent}
          month={monthlyMonth}
          year={monthlyYear}
          onClose={() => setPdfPreviewStudent(null)}
        />
      )}
    </div>
  );
}
