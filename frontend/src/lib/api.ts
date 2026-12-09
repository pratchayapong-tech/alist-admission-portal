import {
  AnnouncementRecord,
  AuthUserProfile,
  CohortResultsResponse,
  PortalUser,
  StudentRecord,
} from '../types';
import { supabase } from './supabase';

const API_BASE = ((import.meta.env.VITE_API_BASE_URL as string) || 'http://localhost:4000').replace(
  /\/$/,
  ''
);

const STORAGE_BUCKET = 'student-files';

async function getAuthHeaders(): Promise<Record<string, string>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('You are not signed in. Please sign in again.');
  }

  return {
    Authorization: `Bearer ${session.access_token}`,
    'Content-Type': 'application/json',
  };
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      ...headers,
      ...(init.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : await res.text();

  if (!res.ok) {
    const message =
      typeof data === 'object' && data && 'error' in data
        ? String((data as { error: string }).error)
        : `Request failed (${res.status})`;
    throw new Error(message);
  }

  return data as T;
}

export const api = {
  // Public Student Self-Registration (no token required)
  registerStudent: async (payload: {
    email: string;
    password: string;
    firstName: string;
    familyName: string;
    nickname?: string;
    school: string;
    cycle: string;
    avatar?: string;
  }): Promise<{ ok: boolean; email: string; studentId: string; displayName: string }> => {
    const res = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { error?: string }).error || `Registration failed (${res.status})`);
    }
    return data as { ok: boolean; email: string; studentId: string; displayName: string };
  },

  // Auth / Profile
  getMe: () => apiRequest<{ user: AuthUserProfile }>('/api/me'),
  updateMe: (displayName: string) =>
    apiRequest<{ user: AuthUserProfile }>('/api/me', {
      method: 'PATCH',
      body: JSON.stringify({ displayName }),
    }),

  // Students
  listStudents: () => apiRequest<{ students: StudentRecord[] }>('/api/students'),
  getStudent: (id: string) => apiRequest<{ student: StudentRecord }>(`/api/students/${encodeURIComponent(id)}`),
  createStudent: (payload: Partial<StudentRecord>) =>
    apiRequest<{ student: StudentRecord }>('/api/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateStudent: (id: string, patch: Partial<StudentRecord>) =>
    apiRequest<{ student: StudentRecord }>(`/api/students/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  softDeleteStudent: (id: string) =>
    apiRequest<{ student: StudentRecord }>(`/api/students/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // 30-Day Bin
  listBin: () => apiRequest<{ students: StudentRecord[] }>('/api/students/bin'),
  restoreStudent: (id: string) =>
    apiRequest<{ student: StudentRecord }>(`/api/students/${encodeURIComponent(id)}/restore`, {
      method: 'POST',
    }),
  permanentlyDeleteStudent: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/students/${encodeURIComponent(id)}/permanent`, {
      method: 'DELETE',
    }),
  emptyBin: () =>
    apiRequest<{ ok: boolean; deletedCount: number }>('/api/students/bin/empty', {
      method: 'DELETE',
    }),

  // Announcements
  listAnnouncements: () => apiRequest<{ announcements: AnnouncementRecord[] }>('/api/announcements'),
  createAnnouncement: (payload: { title: string; body: string; pinned?: boolean }) =>
    apiRequest<{ announcement: AnnouncementRecord }>('/api/announcements', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  deleteAnnouncement: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/announcements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Cohort Results (server-anonymised for Students/Parents)
  getCohortResults: (cycle: string) =>
    apiRequest<CohortResultsResponse>(`/api/results?cycle=${encodeURIComponent(cycle)}`),

  // Portal Users (Admin-only)
  listUsers: () => apiRequest<{ users: PortalUser[] }>('/api/users'),
  createUser: (payload: {
    email: string;
    password: string;
    name?: string;
    role: 'viewer' | 'editor';
    accountType: 'student' | 'parent';
    linkedStudentId: string;
  }) =>
    apiRequest<{ user: PortalUser }>('/api/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateUser: (
    id: string,
    payload: {
      role?: 'viewer' | 'editor';
      name?: string;
      linkedStudentId?: string;
      newPassword?: string;
    }
  ) =>
    apiRequest<{ user?: PortalUser; ok?: boolean }>(`/api/users/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteUser: (id: string) =>
    apiRequest<{ ok: boolean }>(`/api/users/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  // Private File Storage (Supabase Storage via signed URLs)
  uploadStudentFile: async (
    studentId: string,
    category: 'exams' | 'activities' | 'programme-a',
    file: File
  ): Promise<{ path: string; name: string }> => {
    const { path, token } = await apiRequest<{
      path: string;
      token: string;
      signedUrl: string;
    }>('/api/storage/upload-url', {
      method: 'POST',
      body: JSON.stringify({
        studentId,
        category,
        fileName: file.name,
      }),
    });

    const { error } = await supabase.storage
      .from(STORAGE_BUCKET)
      .uploadToSignedUrl(path, token, file);

    if (error) {
      throw new Error(error.message || 'File upload to Supabase Storage failed.');
    }

    return { path, name: file.name };
  },

  getSignedFileUrl: async (path: string): Promise<string> => {
    const { signedUrl } = await apiRequest<{ signedUrl: string }>('/api/storage/signed-url', {
      method: 'POST',
      body: JSON.stringify({ path }),
    });
    return signedUrl;
  },

  deleteStoredFile: (path: string) =>
    apiRequest<{ ok: boolean }>('/api/storage/file', {
      method: 'DELETE',
      body: JSON.stringify({ path }),
    }),

  // Backups (Admin-only)
  downloadCsvBackup: async (): Promise<void> => {
    const headers = await getAuthHeaders();
    const res = await fetch(`${API_BASE}/api/backups/csv`, { headers });
    if (!res.ok) throw new Error('Failed to export CSV backup.');
    const csvText = await res.text();
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alist-admission-backup-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  },

  downloadJsonBackup: async (): Promise<void> => {
    const snapshot = await apiRequest<Record<string, unknown>>('/api/backups/json');
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alist-admission-full-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  restoreJsonBackup: (students: StudentRecord[]) =>
    apiRequest<{ ok: boolean; restoredCount: number }>('/api/backups/restore', {
      method: 'POST',
      body: JSON.stringify({ students }),
    }),
};
