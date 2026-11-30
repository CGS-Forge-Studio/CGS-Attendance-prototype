import { ClassDetails, AttendanceSubmissionPayload, Student, AuthUser } from '../types/attendance';

export interface SessionSummary {
  date: string;
  presentCount: number;
  absentCount: number;
  odCount: number;
  rate: number;
}

export interface ClassAnalytics {
  totalStrength: number;
  totalSessions: number;
  avgAttendanceRate: number;
  highestThisMonth: SessionSummary | null;
  statusTotals: {
    present: number;
    absent: number;
    onDuty: number;
  };
  recentHistory: SessionSummary[];
}

export interface HolidayRecord {
  id: number;
  date: string;
  reason: string | null;
}

const DEFAULT_RENDER_BACKEND_URL = 'https://cgs-attendance-prototype.onrender.com';
const TOKEN_KEY = 'cgs_token';
const USER_KEY = 'cgs_user';

export function buildApiUrl(path: string): string {
  const envUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  const rawBase =
    envUrl ||
    (typeof window !== 'undefined' &&
    !window.location.hostname.includes('localhost') &&
    !window.location.hostname.includes('127.0.0.1')
      ? DEFAULT_RENDER_BACKEND_URL
      : 'http://localhost:3001');

  const cleanBase = rawBase.replace(/\/+$/, '');
  const cleanPath = ('/' + path.replace(/^\/+/, '')).replace(/\/+/g, '/');
  return `${cleanBase}${cleanPath}`;
}

function getAuthHeaders(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  const data = await res.json().catch(() => null);
  return data?.message || `${fallback} (HTTP ${res.status})`;
}

export const apiService = {
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(TOKEN_KEY);
  },

  getStoredUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  logout(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  async login(loginId: string, password: string): Promise<{ accessToken: string; user: AuthUser }> {
    const endpoint = buildApiUrl('/api/auth/login');
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ loginId: loginId.trim(), password }),
    });

    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Invalid ID or password'));
    }

    const data = await res.json();
    if (typeof window !== 'undefined') {
      localStorage.setItem(TOKEN_KEY, data.accessToken);
      localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    }
    return data;
  },

  async getClassDetails(className = '11', section = 'c'): Promise<ClassDetails> {
    const endpoint = buildApiUrl(`/api/class/${className}-${section}/details`);
    const res = await fetch(endpoint, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to load class details'));
    }
    return await res.json();
  },

  async getClassStudents(className = '11', section = 'c'): Promise<Student[]> {
    const endpoint = buildApiUrl(`/api/class/${className}-${section}/students`);
    const res = await fetch(endpoint, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to load student roster'));
    }
    return await res.json();
  },

  async getAttendanceForDate(dateStr: string): Promise<Record<number, 'pre' | 'ab' | 'od'>> {
    const endpoint = `${buildApiUrl('/api/attendance')}?date=${encodeURIComponent(dateStr)}`;
    const res = await fetch(endpoint, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, `Failed to load attendance for ${dateStr}`));
    }
    const data = await res.json();
    return data.records || {};
  },

  async submitAttendance(
    payload: AttendanceSubmissionPayload
  ): Promise<{ success: boolean; message: string }> {
    const endpoint = buildApiUrl('/api/attendance');
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify(payload),
    });

    if (res.status === 401) {
      throw new Error('Session expired or unauthorized. Please sign in again.');
    }
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to save attendance'));
    }
    return await res.json();
  },

  async deleteAttendanceForDate(dateStr: string): Promise<{ success: boolean; message: string; deletedCount: number }> {
    const endpoint = `${buildApiUrl('/api/attendance')}?date=${encodeURIComponent(dateStr)}`;
    const res = await fetch(endpoint, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        ...getAuthHeaders(),
      },
    });
    if (res.status === 401) {
      throw new Error('Session expired or unauthorized. Please sign in again.');
    }
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to delete attendance'));
    }
    return await res.json();
  },

  async getHolidays(): Promise<HolidayRecord[]> {
    const endpoint = buildApiUrl('/api/attendance/holidays');
    const res = await fetch(endpoint, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to load holidays'));
    }
    return await res.json();
  },

  async markHoliday(date: string, reason?: string): Promise<{ success: boolean; purgedCount: number }> {
    const endpoint = buildApiUrl('/api/attendance/holidays');
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ date, reason }),
    });
    if (res.status === 401) {
      throw new Error('Session expired or unauthorized. Please sign in again.');
    }
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to mark holiday'));
    }
    return await res.json();
  },

  async removeHoliday(date: string): Promise<{ success: boolean }> {
    const endpoint = buildApiUrl(`/api/attendance/holidays/${encodeURIComponent(date)}`);
    const res = await fetch(endpoint, {
      method: 'DELETE',
      headers: {
        Accept: 'application/json',
        ...getAuthHeaders(),
      },
    });
    if (res.status === 401) {
      throw new Error('Session expired or unauthorized. Please sign in again.');
    }
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to remove holiday'));
    }
    return await res.json();
  },

  async getClassAnalytics(className = '11-C'): Promise<ClassAnalytics> {
    const endpoint = buildApiUrl(`/api/attendance/analytics/${encodeURIComponent(className)}`);
    const res = await fetch(endpoint, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Failed to fetch analytics'));
    }
    return await res.json();
  },
};
