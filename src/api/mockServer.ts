/**
 * In-app mock of the ShiftTrack API. Data persists in AsyncStorage so shifts
 * (including an active one) survive app restarts, like a real backend would.
 * Set `devFlags.simulateError = true` to make every call fail (for error states).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiError } from './errors';
import type { LoginResponse, Shift } from './types';
import { addDays, parseDateKey, startOfWeekKey, toDateKey } from '../utils/time';

const DB_KEY = 'shifttrack.mockdb.v1';
const TOKEN = 'abc123';
const USER = { id: 'u1', name: 'Alex' };
const VALID_EMAIL = 'staff@shifttrack.test';
const VALID_PASSWORD = 'Password123';

export const devFlags = { simulateError: false, latencyMs: 500 };

let cache: Shift[] | null = null;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function seed(): Shift[] {
  const monday = startOfWeekKey();
  const today = toDateKey(new Date());
  const out: Shift[] = [];
  for (let i = 0; i < 3; i++) {
    const date = addDays(monday, i);
    if (date >= today) break;
    const start = parseDateKey(date);
    start.setHours(9 + i, 0, 0, 0);
    const end = new Date(start.getTime() + 8 * 3600_000);
    out.push({
      id: `seed${i}`,
      date,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      breakMinutes: 30,
    });
  }
  return out;
}

async function load(): Promise<Shift[]> {
  if (cache) return cache;
  const raw = await AsyncStorage.getItem(DB_KEY);
  cache = raw ? (JSON.parse(raw) as Shift[]) : seed();
  if (!raw) await save();
  return cache;
}

async function save() {
  await AsyncStorage.setItem(DB_KEY, JSON.stringify(cache));
}

function validate(s: Pick<Shift, 'startTime' | 'endTime' | 'breakMinutes'>) {
  const start = Date.parse(s.startTime);
  if (Number.isNaN(start)) throw new ApiError(422, 'Invalid start time.');
  if (!Number.isInteger(s.breakMinutes) || s.breakMinutes < 0) throw new ApiError(422, 'Invalid break length.');
  if (s.endTime !== null) {
    const end = Date.parse(s.endTime);
    if (Number.isNaN(end) || end <= start) throw new ApiError(422, 'End time must be after start time.');
    if (s.breakMinutes >= (end - start) / 60000) throw new ApiError(422, 'Break must be shorter than the shift.');
  }
}

export async function handle<T>(
  method: 'GET' | 'POST' | 'PATCH',
  url: string,
  body?: any,
  token?: string | null,
): Promise<T> {
  await sleep(devFlags.latencyMs);
  if (devFlags.simulateError) throw new ApiError(503, 'The server is unavailable. Please try again.');

  const [path, query = ''] = url.split('?');

  if (method === 'POST' && path === '/auth/login') {
    const email = String(body?.email ?? '').trim().toLowerCase();
    if (email !== VALID_EMAIL || body?.password !== VALID_PASSWORD) {
      throw new ApiError(401, 'Incorrect email or password.');
    }
    const res: LoginResponse = { token: TOKEN, user: USER };
    return res as T;
  }

  if (token !== TOKEN) throw new ApiError(401, 'Your session has expired. Please log in again.');
  const db = await load();

  if (method === 'GET' && path === '/shifts') {
    const weekStart = /weekStart=(\d{4}-\d{2}-\d{2})/.exec(query)?.[1];
    if (!weekStart) throw new ApiError(400, 'weekStart is required (YYYY-MM-DD).');
    const weekEnd = addDays(weekStart, 7);
    return db
      .filter((s) => s.date >= weekStart && s.date < weekEnd)
      .sort((a, b) => a.startTime.localeCompare(b.startTime)) as T;
  }

  if (method === 'POST' && path === '/shifts') {
    const shift = { ...body, breakMinutes: body?.breakMinutes ?? 0, endTime: body?.endTime ?? null };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(shift.date ?? '')) throw new ApiError(422, 'Invalid date.');
    validate(shift);
    if (shift.endTime === null && db.some((s) => s.endTime === null)) {
      throw new ApiError(409, 'You already have an active shift.');
    }
    const created: Shift = {
      ...shift,
      id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    };
    db.push(created);
    await save();
    return created as T;
  }

  const patch = method === 'PATCH' ? /^\/shifts\/([^/]+)$/.exec(path) : null;
  if (patch) {
    const shift = db.find((s) => s.id === patch[1]);
    if (!shift) throw new ApiError(404, 'Shift not found.');
    const next = { ...shift, ...body, id: shift.id };
    validate(next);
    Object.assign(shift, next);
    await save();
    return shift as T;
  }

  throw new ApiError(404, 'Not found.');
}
