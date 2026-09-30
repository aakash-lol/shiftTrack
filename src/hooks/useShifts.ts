import { useCallback, useRef, useState } from 'react';
import { api } from '../api/client';
import { errorMessage } from '../api/errors';
import type { Shift } from '../api/types';

export type LoadMode = 'initial' | 'silent' | 'pull';

export function useShifts(weekStart: string) {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0); // ignore out-of-order responses

  const load = useCallback(
    async (mode: LoadMode = 'initial') => {
      const id = ++latest.current;
      if (mode === 'initial') setStatus('loading');
      if (mode === 'pull') setRefreshing(true);
      try {
        const data = await api.getShifts(weekStart);
        if (id !== latest.current) return;
        setShifts(data);
        setError(null);
        setStatus('ready');
      } catch (e) {
        if (id !== latest.current) return;
        setError(errorMessage(e, 'Could not load your shifts.'));
        setStatus('error');
      } finally {
        if (id === latest.current) setRefreshing(false);
      }
    },
    [weekStart],
  );

  return { shifts, status, error, refreshing, load };
}
