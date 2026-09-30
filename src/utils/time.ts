import type { Shift } from '../api/types';

const pad = (n: number) => String(n).padStart(2, '0');

export const toDateKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, n: number): string {
  const d = parseDateKey(key);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
}

/** Monday of the week containing `d`, as YYYY-MM-DD (local time). */
export function startOfWeekKey(d: Date = new Date()): string {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  c.setDate(c.getDate() - ((c.getDay() + 6) % 7));
  return toDateKey(c);
}

/** Builds a Date on `dateKey` using the hours/minutes of `time`. */
export function combineDateAndTime(dateKey: string, time: Date): Date {
  const d = parseDateKey(dateKey);
  d.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return d;
}

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

export const formatDateLabel = (key: string) =>
  parseDateKey(key).toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

export function formatWeekRange(weekStart: string): string {
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  const a = parseDateKey(weekStart).toLocaleDateString([], opts);
  const b = parseDateKey(addDays(weekStart, 6)).toLocaleDateString([], opts);
  return `${a} – ${b}`;
}

/** Worked minutes = (end or now) - start - break. Never negative. */
export function workedMinutes(s: Shift, nowMs: number = Date.now()): number {
  const end = s.endTime ? Date.parse(s.endTime) : nowMs;
  return Math.max(0, Math.round((end - Date.parse(s.startTime)) / 60000) - s.breakMinutes);
}

export function formatDuration(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${pad(minutes % 60)}m`;
}

export function formatTimer(ms: number): string {
  const t = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(t / 3600))}:${pad(Math.floor((t % 3600) / 60))}:${pad(t % 60)}`;
}
