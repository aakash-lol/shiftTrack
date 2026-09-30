import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api, setAuthToken, setUnauthorizedHandler } from '../api/client';
import type { User } from '../api/types';

const SESSION_KEY = 'shifttrack.session';

type Status = 'loading' | 'signedOut' | 'signedIn';
interface AuthValue {
  status: Status;
  user: User | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<User | null>(null);

  const signOut = useCallback(async () => {
    setAuthToken(null);
    setUser(null);
    setStatus('signedOut');
    try {
      await SecureStore.deleteItemAsync(SESSION_KEY);
    } catch {}
  }, []);

  // Restore the session (token lives in the Keychain via SecureStore).
  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(SESSION_KEY);
        const s = raw ? (JSON.parse(raw) as { token?: string; user?: User }) : null;
        if (s?.token && s.user) {
          setAuthToken(s.token);
          setUser(s.user);
          setStatus('signedIn');
          return;
        }
      } catch {}
      setStatus('signedOut');
    })();
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => void signOut());
  }, [signOut]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { token, user: u } = await api.login(email, password); // throws ApiError on failure
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify({ token, user: u }));
    setAuthToken(token);
    setUser(u);
    setStatus('signedIn');
  }, []);

  const value = useMemo(() => ({ status, user, signIn, signOut }), [status, user, signIn, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
