/** Local calendar day as "2026-12-22". */
export const dayKey = (value: string | number | Date) => {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

/**
 * Days in a row with activity, ending today. A streak that reached yesterday
 * still counts, because today is not over yet.
 */
export const currentStreak = (days: Iterable<string>, now = new Date()) => {
  const active = new Set(days);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  if (!active.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (active.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
};
