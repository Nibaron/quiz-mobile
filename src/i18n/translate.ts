import bn from './bn.json';
import en from './en.json';

export type Language = 'en' | 'bn';
export type Vars = Record<string, string | number | null | undefined>;

interface Dictionary {
  [key: string]: string | Dictionary;
}

const DICTIONARIES: Record<Language, Dictionary> = { en, bn };
export const LANGUAGES: Language[] = ['en', 'bn'];
const DEFAULT_LANGUAGE: Language = 'en';

export const deviceLanguage = (): Language =>
  Intl.DateTimeFormat().resolvedOptions().locale.startsWith('bn') ? 'bn' : 'en';

const lookup = (dictionary: Dictionary, path: string) =>
  path
    .split('.')
    .reduce<string | Dictionary | undefined>(
      (node, part) => (typeof node === 'object' ? node[part] : undefined),
      dictionary,
    );

const LOCALES: Record<Language, string> = { en: 'en-US', bn: 'bn-BD' };
const ZERO: Record<Language, number> = { en: 0x30, bn: 0x9e6 };

/** Digits are mapped here so they do not depend on the phone's Intl data. */
export const formatNumber = (lang: Language, value: number | string) =>
  String(value).replace(/\d/g, digit =>
    String.fromCharCode(ZERO[lang] + Number(digit)),
  );

export const formatDate = (lang: Language, value: string | number | Date) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(LOCALES[lang], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

/**
 * t('quizCard.questions', { count: 3 }) gives "3 Questions".
 * - Falls back to English, then to the key itself.
 * - With a numeric `count`, uses `<key>_one` or `<key>_other` when they exist.
 * - Replaces {{name}} placeholders; numbers are shown in the language's digits.
 */
export const translate = (lang: Language, key: string, vars: Vars = {}) => {
  const dictionary = DICTIONARIES[lang];
  const fallback = DICTIONARIES[DEFAULT_LANGUAGE];

  let path = key;
  if (typeof vars.count === 'number') {
    const plural = `${key}_${vars.count === 1 ? 'one' : 'other'}`;
    if (
      lookup(dictionary, plural) !== undefined ||
      lookup(fallback, plural) !== undefined
    ) {
      path = plural;
    }
  }

  const template = lookup(dictionary, path) ?? lookup(fallback, path);
  if (typeof template !== 'string') return key;

  return template.replace(/\{\{(\w+)\}\}/g, (_, name: string) => {
    const value = vars[name];
    if (value === undefined || value === null) return '';
    return typeof value === 'number' ? formatNumber(lang, value) : value;
  });
};
