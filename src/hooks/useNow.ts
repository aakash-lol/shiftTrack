import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

/**
 * Ticking "now". The timer is always derived from the shift's stored startTime,
 * never from a counter, so it stays correct across backgrounding and restarts.
 * We also resync immediately when the app returns to the foreground.
 */
export function useNow(enabled: boolean, intervalMs = 1000): number {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') setNow(Date.now());
    });
    return () => {
      clearInterval(id);
      sub.remove();
    };
  }, [enabled, intervalMs]);
  return now;
}
