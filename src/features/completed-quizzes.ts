import { attemptsQuery, queryClient, quizQuery } from '../api/queries';
import type { QuizAttempts, QuizDetail } from '../api/types';
import { saveCompletedQuiz } from '../store/practice';
import {
  percentOf,
  rankAttempts,
  reviewQuestions,
  type RankedAttempt,
  type ReviewedQuestion,
} from '../utils/score';

export interface QuizResult {
  mine: RankedAttempt;
  players: number;
  totalMarks: number;
  percent: number;
  questions: ReviewedQuestion[];
}

/** The user's result, or null when they have not taken the quiz. */
export const buildResult = (
  userId: string,
  quiz: QuizDetail,
  data: QuizAttempts,
): QuizResult | null => {
  const mine = rankAttempts(data.attempts).find(
    attempt => attempt.user.id === userId,
  );
  if (!mine) return null;
  return {
    mine,
    players: data.attempts.length,
    totalMarks: data.quiz.total_marks,
    percent: percentOf(mine.score, data.quiz.total_marks),
    questions: reviewQuestions(quiz.questions, mine),
  };
};

/** Loads a completed quiz and keeps it on the phone for offline practice. */
export const downloadCompletedQuiz = async (userId: string, quizId: string) => {
  const [quiz, attempts] = await Promise.all([
    queryClient.fetchQuery(quizQuery(quizId)),
    queryClient.fetchQuery(attemptsQuery(quizId)),
  ]);
  const result = buildResult(userId, quiz, attempts);
  if (result) saveCompletedQuiz(userId, quiz, result.questions);
};
