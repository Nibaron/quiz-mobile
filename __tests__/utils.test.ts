import { isTokenExpired, tokenExpiresAt } from '../src/api/jwt';
import { nextOccurrence } from '../src/features/reminder';
import bn from '../src/i18n/bn.json';
import en from '../src/i18n/en.json';
import { translate } from '../src/i18n/translate';
import { shuffle } from '../src/utils/shuffle';
import { currentStreak } from '../src/utils/streak';
import { fakeToken } from '../test-utils/fake-token';

describe('jwt', () => {
  test('reads the expiry time', () => {
    expect(tokenExpiresAt(fakeToken({ id: 'abc', exp: 1_800_000_000 }))).toBe(
      1_800_000_000_000,
    );
  });
  test('treats a token as expired shortly before its end', () => {
    const now = Math.floor(Date.now() / 1000);
    expect(isTokenExpired(fakeToken({ exp: now + 10 }))).toBe(true);
    expect(isTokenExpired(fakeToken({ exp: now + 300 }))).toBe(false);
    expect(isTokenExpired('not-a-token')).toBe(false);
  });
});

describe('streak', () => {
  const now = new Date(2026, 11, 22, 9);
  test('counts days in a row, across a month end', () => {
    expect(
      currentStreak(['2026-12-02', '2026-12-01', '2026-11-30', '2026-11-28'], new Date(2026, 11, 2, 23)),
    ).toBe(3);
  });
  test('yesterday still counts, the day before does not', () => {
    expect(currentStreak(['2026-12-21', '2026-12-20'], now)).toBe(2);
    expect(currentStreak(['2026-12-20'], now)).toBe(0);
    expect(currentStreak([], now)).toBe(0);
  });
});

describe('translations', () => {
  const keys = (node: object, prefix = ''): string[] =>
    Object.entries(node).flatMap(([key, value]) =>
      typeof value === 'object'
        ? keys(value, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    );
  const placeholders = (text: string) =>
    (text.match(/\{\{\w+\}\}/g) ?? []).sort();

  test('both languages have the same keys and placeholders', () => {
    expect(keys(bn).sort()).toEqual(keys(en).sort());
    for (const key of keys(en)) {
      const text = (dictionary: object) =>
        key
          .split('.')
          .reduce<unknown>(
            (node, part) => (node as Record<string, unknown>)[part],
            dictionary,
          ) as string;
      expect([key, placeholders(text(bn))]).toEqual([
        key,
        placeholders(text(en)),
      ]);
    }
  });

  test('picks the plural form and the language digits', () => {
    expect(translate('en', 'quizCard.questions', { count: 1 })).toBe(
      '1 Question',
    );
    expect(translate('en', 'quizCard.questions', { count: 10 })).toBe(
      '10 Questions',
    );
    expect(translate('bn', 'quizCard.questions', { count: 10 })).toContain(
      '\u09e7\u09e6',
    );
    expect(translate('en', 'no.such.key')).toBe('no.such.key');
  });
});

test('shuffle keeps every item and leaves the original alone', () => {
  const items = ['a', 'b', 'c', 'd'];
  expect(shuffle(items).sort()).toEqual(items);
  expect(items).toEqual(['a', 'b', 'c', 'd']);
});

test('the reminder moves to tomorrow once the time has passed', () => {
  const now = new Date(2026, 11, 31, 20, 0);
  expect(nextOccurrence(20, 30, now)).toEqual(new Date(2026, 11, 31, 20, 30));
  expect(nextOccurrence(20, 0, now)).toEqual(new Date(2027, 0, 1, 20, 0));
});
