export interface User {
  id: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

/** endTime === null means the shift is currently active. */
export interface Shift {
  id: string;
  date: string; // YYYY-MM-DD (local calendar date the shift started on)
  startTime: string; // ISO 8601
  endTime: string | null; // ISO 8601
  breakMinutes: number;
}

export type NewShift = Omit<Shift, 'id'>;
export type ShiftPatch = Partial<Omit<Shift, 'id'>>;
