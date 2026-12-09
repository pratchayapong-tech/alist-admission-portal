import { BIN_RETENTION_DAYS, MONTH_NAMES } from '../lib/constants';

/**
 * Returns today's date as YYYY-MM-DD in local time.
 */
export function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthYear(): { month: string; year: string } {
  const now = new Date();
  return {
    month: MONTH_NAMES[now.getMonth()] || 'January',
    year: String(now.getFullYear()),
  };
}

export function getFormattedTodayHeader(): string {
  const now = new Date();
  const formatted = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const year = now.getFullYear();
  return `${formatted} · Academic Year ${year}–${year + 1}`;
}

export function isOverdue(dateStr?: string): boolean {
  if (!dateStr) return false;
  return dateStr < getTodayStr();
}

export function isThisWeek(dateStr?: string): boolean {
  if (!dateStr) return false;
  const today = getTodayStr();
  const nextWeek = new Date();
  nextWeek.setDate(nextWeek.getDate() + 7);
  const y = nextWeek.getFullYear();
  const m = String(nextWeek.getMonth() + 1).padStart(2, '0');
  const d = String(nextWeek.getDate()).padStart(2, '0');
  const weekEnd = `${y}-${m}-${d}`;
  return dateStr >= today && dateStr <= weekEnd;
}

export function formatDateDisplay(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const cleanDate = dateStr.slice(0, 10);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const parts = cleanDate.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${months[monthIdx] || ''} ${day}, ${year}`;
}

export function getDaysDiff(dateStr?: string): number {
  if (!dateStr) return 0;
  const d1 = new Date(`${getTodayStr()}T00:00:00`).getTime();
  const d2 = new Date(`${dateStr.slice(0, 10)}T00:00:00`).getTime();
  return Math.max(0, Math.floor((d1 - d2) / (1000 * 60 * 60 * 24)));
}

export function getDaysRemainingInBin(deletedAtStr?: string | null): number {
  if (!deletedAtStr) return BIN_RETENTION_DAYS;
  const deletedTime = new Date(deletedAtStr).getTime();
  const elapsedDays = Math.floor((Date.now() - deletedTime) / (1000 * 60 * 60 * 24));
  return Math.max(0, BIN_RETENTION_DAYS - Math.max(0, elapsedDays));
}
