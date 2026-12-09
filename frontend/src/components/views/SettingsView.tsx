import React, { useState } from 'react';
import { AlertCircle, KeyRound, LogOut, Settings, Trash2, Users } from 'lucide-react';
import { api } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { AuthUserProfile, PortalUser, StudentRecord } from '../../types';
import { getStudentFullName } from '../../utils/progress';

interface SettingsViewProps {
  currentUser: AuthUserProfile;
  students: StudentRecord[];
  portalUsers: PortalUser[];
  onRefreshUsers: () => Promise<void>;
  onRefreshStudents: () => Promise<void>;
  onUpdateDisplayName: (name: string) => Promise<void>;
  onSignOut: () => void;
  triggerToast: (msg: string) => void;
}

export function SettingsView({
  currentUser,
  students,
  portalUsers,
  onRefreshUsers,
  onRefreshStudents,
  onUpdateDisplayName,
  onSignOut,
  triggerToast,
}: SettingsViewProps) {
  const [displayName, setDisplayName] = useState(currentUser.displayName || 'PGak');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Student & Parent Provisioning Form
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserAccountType, setNewUserAccountType] = useState<'student' | 'parent'>('student');
  const [newUserRole, setNewUserRole] = useState<'viewer' | 'editor'>('viewer');
  const [newUserStudentId, setNewUserStudentId] = useState(students[0]?.id || '');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setBusy(true);
    try {
      await onUpdateDisplayName(displayName.trim() || 'PGak');
      triggerToast('Administrator profile updated');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      setNewPassword('');
      setConfirmPassword('');
      triggerToast('Supabase Admin password updated');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleAddPortalUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const targetId = newUserStudentId || students[0]?.id;
    if (!newUserEmail.trim() || !targetId) {
      setErrorMsg('Please select a student and enter an email address.');
      return;
    }
    if (newUserPassword.length < 6) {
      setErrorMsg('Initial password must be at least 6 characters long.');
      return;
    }

    setBusy(true);
    try {
      await api.createUser({
        email: newUserEmail.trim().toLowerCase(),
        password: newUserPassword,
        name: newUserName.trim() || undefined,
        role: newUserRole,
        accountType: newUserAccountType,
        linkedStudentId: targetId,
      });
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      await onRefreshUsers();
      triggerToast(`Created ${newUserAccountType} (${newUserRole}) account`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleResetMemberPassword = async (u: PortalUser) => {
    const pwd = window.prompt(`Enter a new password (min 6 characters) for ${u.email}:`);
    if (!pwd) return;
    if (pwd.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    try {
      await api.updateUser(u.id, { newPassword: pwd });
      triggerToast(`Password reset for ${u.email}`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  const handleRestoreJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        if (!Array.isArray(parsed.students)) {
          throw new Error('JSON file does not contain a "students" array.');
        }
        const res = await api.restoreJsonBackup(parsed.students);
        await onRefreshStudents();
        triggerToast(`Restored ${res.restoredCount} student records from backup`);
      } catch (err) {
        setErrorMsg((err as Error).message || 'Invalid backup JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#121214]">
            Admin, Roles & Backup Settings
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            A-list Admission Consultation · Provision Student/Parent Supabase accounts, export backups, and manage security
          </p>
        </div>

        <button
          onClick={onSignOut}
          className="px-4 py-2 rounded-full bg-[#121214] hover:bg-stone-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-rose-300" />
          <span>Sign Out Now</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-[#FDF2F4] border border-[#F3C6CF] text-[#7A182B] font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. Student & Parent Portal Accounts */}
      <div className="bg-white rounded-2xl border border-[#E5DCDE] p-6 shadow-2xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#7A182B]" />
            <h2 className="font-extrabold text-base text-[#121214]">
              Student & Parent Access Roles (Viewer / Editor)
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#FAF8F8] border border-[#E5DCDE] text-[11px] font-semibold text-stone-600">
            Accounts are pre-confirmed in Supabase Auth · Private notes & care status stay hidden
          </span>
        </div>

        <form
          onSubmit={handleAddPortalUser}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 p-4 rounded-2xl bg-[#FAF8F8] border border-[#E5DCDE]"
        >
          <div>
            <label className="block font-bold text-[#121214] mb-1">Account Type</label>
            <select
              value={newUserAccountType}
              onChange={(e) => setNewUserAccountType(e.target.value as 'student' | 'parent')}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
            >
              <option value="student">Student</option>
              <option value="parent">Parent</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#121214] mb-1">Linked Student</label>
            <select
              value={newUserStudentId || students[0]?.id || ''}
              onChange={(e) => setNewUserStudentId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-semibold"
            >
              {students.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.nickname} ({st.cycle})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#121214] mb-1">Role</label>
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value as 'viewer' | 'editor')}
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white font-bold text-[#7A182B]"
            >
              <option value="viewer">Viewer (Read-Only)</option>
              <option value="editor">Editor (Grades/Exams/Activities/Plans)</option>
            </select>
          </div>
          <div>
            <label className="block font-bold text-[#121214] mb-1">Display Name</label>
            <input
              type="text"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Optional"
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-[#121214] mb-1">Email *</label>
            <input
              required
              type="email"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
            />
          </div>
          <div>
            <label className="block font-bold text-[#121214] mb-1">Password *</label>
            <input
              required
              minLength={6}
              type="text"
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              placeholder="Min 6 chars"
              className="w-full px-3 py-2 rounded-xl border border-[#DFD5D7] bg-white"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-6 flex justify-end pt-1">
            <button
              type="submit"
              disabled={busy || students.length === 0}
              className="bg-[#7A182B] hover:bg-[#5E1120] disabled:opacity-60 text-white font-bold py-2 px-5 rounded-xl cursor-pointer"
            >
              + Create Portal Account
            </button>
          </div>
        </form>

        <div className="divide-y divide-stone-100 border border-[#E5DCDE] rounded-2xl overflow-hidden">
          {portalUsers.length === 0 ? (
            <div className="p-6 text-center text-stone-400">
              No Student or Parent accounts created yet.
            </div>
          ) : (
            portalUsers.map((u) => {
              const linked = students.find((s) => s.id === u.linkedStudentId);
              return (
                <div
                  key={u.id}
                  className="p-3.5 bg-white flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-extrabold text-[#121214]">
                      {u.name} ·{' '}
                      <span className="uppercase text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                        {u.accountType}
                      </span>
                    </div>
                    <div className="text-stone-500">
                      {u.email} · Linked to:{' '}
                      <strong className="text-[#121214]">
                        {linked ? `${linked.nickname} (${getStudentFullName(linked)})` : u.linkedStudentId}
                      </strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={u.role}
                      onChange={async (e) => {
                        const nextRole = e.target.value as 'viewer' | 'editor';
                        try {
                          await api.updateUser(u.id, { role: nextRole });
                          await onRefreshUsers();
                          triggerToast(`Updated ${u.email} role to ${nextRole}`);
                        } catch (err) {
                          setErrorMsg((err as Error).message);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl border border-[#DFD5D7] bg-[#FAF8F8] font-bold text-[#7A182B]"
                    >
                      <option value="viewer">Viewer</option>
                      <option value="editor">Editor</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleResetMemberPassword(u)}
                      className="px-2.5 py-1.5 rounded-xl border border-[#DFD5D7] hover:bg-[#FAF8F8] text-[#121214] font-semibold cursor-pointer"
                    >
                      Reset Password
                    </button>

                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Remove portal access for ${u.email}?`)) return;
                        try {
                          await api.deleteUser(u.id);
                          await onRefreshUsers();
                          triggerToast(`Removed ${u.email}`);
                        } catch (err) {
                          setErrorMsg((err as Error).message);
                        }
                      }}
                      className="p-1.5 text-stone-400 hover:text-[#7A182B] cursor-pointer"
                      title="Remove account"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. CSV & Full JSON Backup / Restore */}
      <div className="bg-white rounded-2xl border border-[#E5DCDE] p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-base text-[#121214]">
            CSV & Full System Backup / Restore
          </h2>
          <span className="text-[11px] text-stone-500 font-semibold">
            {students.length} active profiles ready to export
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={async () => {
              try {
                await api.downloadCsvBackup();
                triggerToast('Downloaded CSV backup (ready for Excel / Google Sheets)');
              } catch (err) {
                setErrorMsg((err as Error).message);
              }
            }}
            className="px-4 py-2 rounded-xl bg-[#121214] hover:bg-stone-800 text-white font-bold cursor-pointer"
          >
            Export CSV Backup
          </button>

          <button
            type="button"
            onClick={async () => {
              try {
                await api.downloadJsonBackup();
                triggerToast('Downloaded full JSON backup');
              } catch (err) {
                setErrorMsg((err as Error).message);
              }
            }}
            className="px-4 py-2 rounded-xl border border-[#DFD5D7] hover:bg-[#FAF8F8] text-[#121214] font-bold cursor-pointer"
          >
            Download Full JSON Backup
          </button>

          <label className="px-4 py-2 rounded-xl border border-[#DFD5D7] bg-[#FAF8F8] hover:bg-stone-100 text-[#121214] font-bold cursor-pointer">
            <span>Restore JSON Backup</span>
            <input type="file" accept=".json" onChange={handleRestoreJsonFile} className="hidden" />
          </label>
        </div>
      </div>

      {/* 3. Admin Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-2xl border border-[#E5DCDE] p-6 shadow-2xs space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Settings className="w-4 h-4 text-[#7A182B]" />
            <h2 className="font-extrabold text-base text-[#121214]">Administrator Profile</h2>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F8] border border-[#E5DCDE] text-[11px] font-semibold text-stone-600">
            Authenticated via Supabase Cloud Auth
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-[#121214] mb-1">Advisor Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD5D7]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#121214] mb-1">Admin Sign-In Email</label>
            <input
              type="email"
              disabled
              value={currentUser.email}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD5D7] bg-stone-50 text-stone-500"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="bg-[#7A182B] hover:bg-[#5E1120] text-white font-semibold px-5 py-2.5 rounded-xl shadow-2xs cursor-pointer"
          >
            Save Administrator Name
          </button>
        </div>
      </form>

      {/* 4. Change Admin Password */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white rounded-2xl border border-[#E5DCDE] p-6 shadow-2xs space-y-4"
      >
        <div className="flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-[#7A182B]" />
          <h2 className="font-extrabold text-base text-[#121214]">Change Admin Password</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-[#121214] mb-1">New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD5D7]"
            />
          </div>
          <div>
            <label className="block font-bold text-[#121214] mb-1">Confirm New Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DFD5D7]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={busy}
            className="bg-[#121214] hover:bg-stone-800 text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
