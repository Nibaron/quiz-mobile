import type { Attempt, Question } from '../api/types';

export type AnswerStatus = 'correct' | 'wrong' | 'skipped';

export const answerStatus = (
  correctAnswer: string,
  submitted?: string | null,
): AnswerStatus => {
  if (!submitted) return 'skipped';
  return submitted === correctAnswer ? 'correct' : 'wrong';
};

/** Score of one attempt. Answers are matched by question id, not by position. */
export const scoreAttempt = (attempt: Attempt) => {
  const submitted = new Map(
    attempt.submitted_answers.map(item => [item.question_id, item.answer]),
  );
  const result = { score: 0, correct: 0, wrong: 0, skipped: 0 };
  for (const item of attempt.correct_answers) {
    const status = answerStatus(
      item.answer ?? '',
      submitted.get(item.question_id),
    );
    result[status] += 1;
    if (status === 'correct') result.score += item.marks || 0;
  }
  return result;
};

export type RankedAttempt = Attempt &
  ReturnType<typeof scoreAttempt> & { rank: number };

/** Best score first; equal scores share a rank and the earlier one is listed first. */
export const rankAttempts = (attempts: Attempt[]): RankedAttempt[] => {
  const scored = attempts
    .map(attempt => ({ ...attempt, ...scoreAttempt(attempt) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime(),
    );
  let rank = 0;
  let previous: number | null = null;
  return scored.map(attempt => {
    if (attempt.score !== previous) {
      rank += 1;
      previous = attempt.score;
    }
    return { ...attempt, rank };
  });
};

export interface ReviewedQuestion extends Question {
  submittedAnswer: string | null;
  status: AnswerStatus;
}

export const reviewQuestions = (
  questions: Question[],
  attempt: Attempt,
): ReviewedQuestion[] => {
  const submitted = new Map(
    attempt.submitted_answers.map(item => [item.question_id, item.answer]),
  );
  return questions.map(question => {
    const answer = submitted.get(question.id) || null;
    return {
      ...question,
      submittedAnswer: answer,
      status: answerStatus(question.correctAnswer, answer),
    };
  });
};

export const percentOf = (score: number, total: number) =>
  total > 0 ? Math.round((score / total) * 100) : 0;
