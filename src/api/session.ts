import { useSyncExternalStore } from 'react';
import * as Keychain from 'react-native-keychain';

import { readJson, storage, writeJson } from '../store/storage';
import type { Role, Tokens } from './types';

/**
 * The signed-in session, kept in one place outside React so the axios
 * interceptors always read the latest tokens.
 * - Tokens: encrypted by the phone (Keychain / Keystore).
 * - User details: normal app storage, they are not secret.
 */
export interface SessionUser {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  avatar: string | null;
}

export interface Session {
  user: SessionUser;
  authToken: string;
  refreshToken: string;
}

const TOKEN_SERVICE = 'com.nibaron.quizmobile.session';
const USER_KEY = 'session.user';

let session: Session | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());

// Writes are queued so an older token can never overwrite a newer one
let pendingWrite: Promise<unknown> = Promise.resolve();
const enqueue = (write: () => Promise<unknown>) => {
  pendingWrite = pendingWrite.then(write).catch(() => undefined);
  return pendingWrite;
};

export const getSession = () => session;

export const subscribeSession = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const pickUser = (user: SessionUser): SessionUser => ({
  id: user.id,
  full_name: user.full_name,
  email: user.email,
  role: user.role,
  avatar: user.avatar ?? null,
});

const persistTokens = ({ authToken, refreshToken }: Session) =>
  enqueue(() =>
    Keychain.setGenericPassword(
      'session',
      JSON.stringify({ authToken, refreshToken }),
      { service: TOKEN_SERVICE },
    ),
  );

/** Loads the saved session. Call once, before the first screen is shown. */
export const restoreSession = async () => {
  try {
    const user = readJson<SessionUser>(USER_KEY);
    const saved = await Keychain.getGenericPassword({ service: TOKEN_SERVICE });
    if (user && saved) {
      const tokens = JSON.parse(saved.password) as {
        authToken: string;
        refreshToken: string;
      };
      session = { user, ...tokens };
      notify();
    }
  } catch {
    // Unreadable (for example the phone's lock was reset): start signed out
    session = null;
  }
};

export const startSession = (user: SessionUser, tokens: Tokens) => {
  session = {
    user: pickUser(user),
    authToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
  writeJson(USER_KEY, session.user);
  notify();
  return persistTokens(session);
};

export const updateTokens = (tokens: Partial<Tokens>) => {
  if (!session) return Promise.resolve();
  session = {
    ...session,
    authToken: tokens.accessToken ?? session.authToken,
    refreshToken: tokens.refreshToken ?? session.refreshToken,
  };
  return persistTokens(session);
};

export const updateSessionUser = (changes: Partial<SessionUser>) => {
  if (!session) return;
  session = { ...session, user: pickUser({ ...session.user, ...changes }) };
  writeJson(USER_KEY, session.user);
  notify();
};

export const clearSession = () => {
  session = null;
  storage.remove(USER_KEY);
  notify();
  return enqueue(() =>
    Keychain.resetGenericPassword({ service: TOKEN_SERVICE }),
  );
};

/** The signed-in user, or null for a guest. */
export const useSessionUser = () =>
  useSyncExternalStore(subscribeSession, () => session?.user ?? null);
