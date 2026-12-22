import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { deviceLanguage, type Language } from '../i18n/translate';
import { zustandStorage } from './storage';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface Reminder {
  enabled: boolean;
  hour: number;
  minute: number;
}

interface Settings {
  lang: Language;
  theme: ThemePreference;
  reminder: Reminder;
  setLang: (lang: Language) => void;
  setTheme: (theme: ThemePreference) => void;
  setReminder: (reminder: Partial<Reminder>) => void;
}

export const useSettings = create<Settings>()(
  persist(
    set => ({
      lang: deviceLanguage(),
      theme: 'system',
      reminder: { enabled: false, hour: 20, minute: 0 },
      setLang: lang => set({ lang }),
      setTheme: theme => set({ theme }),
      setReminder: reminder =>
        set(state => ({ reminder: { ...state.reminder, ...reminder } })),
    }),
    { name: 'settings', storage: createJSONStorage(() => zustandStorage) },
  ),
);
