import { useMemo } from 'react';

import { useSettings } from '../store/settings';
import { formatDate, formatNumber, translate, type Vars } from './translate';

/** const { t, n, date, lang } = useTranslation(); */
export function useTranslation() {
  const lang = useSettings(state => state.lang);
  return useMemo(
    () => ({
      lang,
      t: (key: string, vars?: Vars) => translate(lang, key, vars),
      n: (value: number | string) => formatNumber(lang, value),
      date: (value: string | number | Date) => formatDate(lang, value),
    }),
    [lang],
  );
}

export type Translate = ReturnType<typeof useTranslation>['t'];
