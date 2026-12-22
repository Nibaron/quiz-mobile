import type { Translate } from '../i18n/useTranslation';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;
const MIN_NAME = 2;
const MAX_NAME = 80;

/** Same limits as the API. */
export const emailRules = (t: Translate) => ({
  required: t('auth.emailRequired'),
  validate: (value: string) =>
    EMAIL.test(value.trim()) || t('auth.emailInvalid'),
});

export const nameRules = (t: Translate) => ({
  required: t('auth.nameRequired'),
  maxLength: MAX_NAME,
  validate: (value: string) =>
    value.trim().length >= MIN_NAME || t('auth.nameMin'),
});

export const newPasswordRules = (t: Translate) => ({
  required: t('auth.passwordRequired'),
  minLength: { value: MIN_PASSWORD, message: t('auth.passwordMin') },
});
