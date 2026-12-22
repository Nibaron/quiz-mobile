import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Question } from '../api/types';
import { omit } from '../utils/omit';
import { shuffle } from '../utils/shuffle';
import { zustandStorage } from './storage';

/** A quiz in progress. Saved on every answer, so closing the app loses nothing. */
export interface Draft {
  quizId: string;
  title: string;
  total: number;
  index: number;
  answers: Record<string, string>;
  /** Shuffled options per question, so they keep their place after a restart. */
  options: Record<string, string[]>;
  updatedAt: number;
}

interface DraftState {
  byUser: Record<string, Record<string, Draft>>;
  save: (userId: string, draft: Draft) => void;
  remove: (userId: string, quizId: string) => void;
}

export const useDrafts = create<DraftState>()(
  persist(
    set => ({
      byUser: {},
      save: (userId, draft) =>
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: { ...state.byUser[userId], [draft.quizId]: draft },
          },
        })),
      remove: (userId, quizId) =>
        set(state => ({
          byUser: {
            ...state.byUser,
            [userId]: omit(state.byUser[userId] ?? {}, quizId),
          },
        })),
    }),
    { name: 'drafts', storage: createJSONStorage(() => zustandStorage) },
  ),
);

const sameOptions = (a: string[], b: string[]) =>
  a.length === b.length && a.every(option => b.includes(option));

/**
 * The draft to continue with, checked against the quiz as it is now: an admin
 * may have changed questions or options since it was saved.
 */
export const prepareDraft = (
  quiz: { id: string; title: string; questions: Question[] },
  saved?: Draft,
): Draft => {
  const answers: Draft['answers'] = {};
  const options: Draft['options'] = {};
  for (const question of quiz.questions) {
    const previous = saved?.options[question.id];
    options[question.id] =
      previous && sameOptions(previous, question.options)
        ? previous
        : shuffle(question.options);
    const answer = saved?.answers[question.id];
    if (answer && question.options.includes(answer)) {
      answers[question.id] = answer;
    }
  }
  const last = Math.max(quiz.questions.length - 1, 0);
  return {
    quizId: quiz.id,
    title: quiz.title,
    total: quiz.questions.length,
    index: Math.min(saved?.index ?? 0, last),
    answers,
    options,
    updatedAt: saved?.updatedAt ?? Date.now(),
  };
};

const NO_DRAFTS: Record<string, Draft> = {};

export const useUserDrafts = (userId?: string) =>
  useDrafts(state => (userId && state.byUser[userId]) || NO_DRAFTS);
