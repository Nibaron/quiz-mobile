import type { Attempt, Question } from '../src/api/types';
import {
  percentOf,
  rankAttempts,
  reviewQuestions,
  scoreAttempt,
} from '../src/utils/score';

const attempt = (
  id: string,
  answers: (string | null)[],
  submitted_at: string,
): Attempt => ({
  id,
  user: { id: `user-${id}`, full_name: id, avatar: null },
  score: 0,
  submitted_at,
  // Reversed on purpose: answers must be matched by id, not by position
  submitted_answers: answers
    .map((answer, i) => ({ question_id: `q${i}`, answer }))
    .reverse(),
  correct_answers: answers.map((_, i) => ({
    question_id: `q${i}`,
    answer: 'right',
    marks: 5,
  })),
});

test('scores by question id and counts skipped answers', () => {
  expect(
    scoreAttempt(attempt('a', ['right', 'nope', null], '2026-01-01')),
  ).toEqual({ score: 5, correct: 1, wrong: 1, skipped: 1 });
});

test('equal scores share a rank, the next rank follows without a gap', () => {
  const ranked = rankAttempts([
    attempt('late', ['right', 'nope'], '2026-01-02'),
    attempt('best', ['right', 'right'], '2026-01-03'),
    attempt('early', ['right', 'nope'], '2026-01-01'),
    attempt('last', ['nope', 'nope'], '2026-01-01'),
  ]);
  expect(ranked.map(item => [item.id, item.rank])).toEqual([
    ['best', 1],
    ['early', 2],
    ['late', 2],
    ['last', 3],
  ]);
});

test('reviews an empty answer as skipped', () => {
  const questions = ['q0', 'q1'].map(
    id =>
      ({
        id,
        question: id,
        options: ['right', 'nope'],
        correctAnswer: 'right',
        marks: 5,
      } as Question),
  );
  expect(
    reviewQuestions(questions, attempt('a', ['', 'right'], '2026-01-01')).map(
      question => question.status,
    ),
  ).toEqual(['skipped', 'correct']);
});

test('percent of an empty quiz is zero', () => {
  expect(percentOf(0, 0)).toBe(0);
  expect(percentOf(35, 50)).toBe(70);
});
