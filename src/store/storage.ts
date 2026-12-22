import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

/** Fast on-device storage. Tokens never go here, see api/session.ts. */
export const storage = createMMKV({ id: 'quiz' });

/** Adapter for zustand's persist middleware. */
export const zustandStorage: StateStorage = {
  getItem: key => storage.getString(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: key => {
    storage.remove(key);
  },
};

export const readJson = <T>(key: string): T | null => {
  const raw = storage.getString(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
};

export const writeJson = (key: string, value: unknown) =>
  storage.set(key, JSON.stringify(value));
