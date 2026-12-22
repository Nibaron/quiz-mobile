import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { QuizDetail } from '../api/types';
import { omit } from '../utils/omit';
import type { ReviewedQuestion } from '../utils/score';
import { dayKey } from '../utils/streak';
import { readJson, writeJson, zustandStorage } from './storage';

export interface PracticeQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
}

interface UserPractice {
  /** Questions answered wrong or skipped, waiting to be practised. */
  mistakes: Record<string, PracticeQuestion>;
  /** Mistakes later answered right: opening an old result does not bring them back. */
  mastered: Record<string, true>;
  /** Ids of quizzes saved on the phone (their questions are stored one by one). */
  offline: Record<string, true>;
  /** Days with practice, for the streak. */
  days: string[];
}

interface PracticeState {
  byUser: Record<string, UserPractice>;
  update: (userId: string, change: (data: UserPractice) => UserPractice) => void;
}

const EMPTY: UserPractice = { mistakes: {}, mastered: {}, offline: {}, days: [] };
const MAX_DAYS = 400;

const usePracticeStore = create<PracticeState>()(
  persist(
    set => ({
      byUser: {},
      update: (userId, change) =>
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: change(state.byUser[userId] ?? EMPTY),
          },
        })),
    }),
    { name: 'practice', storage: createJSONStorage(() => zustandStorage) },
  ),
);

export const usePractice = (userId?: string) =>
  usePracticeStore(state => (userId && state.byUser[userId]) || EMPTY);

const update = (userId: string, change: (data: UserPractice) => UserPractice) =>
  usePracticeStore.getState().update(userId, change);

export const getMistakes = (userId: string) =>
  Object.values(usePracticeStore.getState().byUser[userId]?.mistakes ?? {});

const toPractice = (question: PracticeQuestion): PracticeQuestion => ({
  id: question.id,
  question: question.question,
  options: question.options,
  correctAnswer: question.correctAnswer,
});

const offlineKey = (userId: string, quizId: string) =>
  `offline.${userId}.${quizId}`;

export interface OfflineQuiz {
  title: string;
  questions: PracticeQuestion[];
}

export const readOfflineQuiz = (userId: string, quizId: string) =>
  readJson<OfflineQuiz>(offlineKey(userId, quizId));

/**
 * Keeps a completed quiz on the phone: all its questions for offline practice,
 * and the missed ones under "My mistakes".
 */
export const saveCompletedQuiz = (
  userId: string,
  quiz: Pick<QuizDetail, 'id' | 'title'>,
  questions: ReviewedQuestion[],
) => {
  writeJson(offlineKey(userId, quiz.id), {
    title: quiz.title,
    questions: questions.map(toPractice),
  });
  update(userId, data => {
    const mistakes = { ...data.mistakes };
    for (const question of questions) {
      if (question.status !== 'correct' && !data.mastered[question.id]) {
        mistakes[question.id] = toPractice(question);
      }
    }
    return { ...data, mistakes, offline: { ...data.offline, [quiz.id]: true } };
  });
};

/** Records one practice answer: right answers leave the mistakes list. */
export const recordPractice = (
  userId: string,
  question: PracticeQuestion,
  correct: boolean,
) =>
  update(userId, data => {
    const today = dayKey(new Date());
    const days = data.days.includes(today)
      ? data.days
      : [...data.days, today].slice(-MAX_DAYS);
    if (!correct) {
      return {
        ...data,
        days,
        mastered: omit(data.mastered, question.id),
        mistakes: { ...data.mistakes, [question.id]: toPractice(question) },
      };
    }
    if (!data.mistakes[question.id]) return { ...data, days };
    return {
      ...data,
      days,
      mistakes: omit(data.mistakes, question.id),
      mastered: { ...data.mastered, [question.id]: true },
    };
  });
