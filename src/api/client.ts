/**
 * Single place the app talks to the API. To use a real backend, replace the
 * `handle(...)` call in `request` with `fetch(BASE_URL + url, ...)`.
 */
import { ApiError } from './errors';
import { handle } from './mockServer';
import type { LoginResponse, NewShift, Shift, ShiftPatch } from './types';

let authToken: string | null = null;
let onUnauthorized: () => void = () => {};

export const setAuthToken = (t: string | null) => {
  authToken = t;
};
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

async function request<T>(method: 'GET' | 'POST' | 'PATCH', url: string, body?: unknown): Promise<T> {
  try {
    return await handle<T>(method, url, body, authToken);
  } catch (e) {
    // Expired/invalid token on an authenticated call: drop the session.
    if (e instanceof ApiError && e.status === 401 && url !== '/auth/login') onUnauthorized();
    throw e;
  }
}

export const api = {
  login: (email: string, password: string) =>
    request<LoginResponse>('POST', '/auth/login', { email, password }),
  getShifts: (weekStart: string) => request<Shift[]>('GET', `/shifts?weekStart=${weekStart}`),
  createShift: (shift: NewShift) => request<Shift>('POST', '/shifts', shift),
  updateShift: (id: string, patch: ShiftPatch) => request<Shift>('PATCH', `/shifts/${id}`, patch),
};
