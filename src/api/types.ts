import type { components } from './schema';

type Schemas = components['schemas'];

/** Response shapes come from the API contract (schema.d.ts is generated). */
export type Category = Schemas['Category'];
export type QuizSummary = Schemas['QuizSummary'];
export type Question = Schemas['Question'];
export type UserProfile = Schemas['UserProfile'];
export type Role = Schemas['Role'];

// The contract marks many fields as optional; these are always sent by the API
export interface QuizDetail {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  thumbnail?: string;
  category?: { id: string; slug: string; name: string; icon: string } | null;
  stats: { total_questions: number; total_marks: number };
  questions: Question[];
  user_attempt: { attempted: boolean; score?: number; percentage?: string };
}

export interface AnswerItem {
  question_id: string;
  answer: string | null;
}

export interface Attempt {
  id: string;
  user: { id: string; full_name: string; avatar: string | null };
  score: number;
  submitted_at: string;
  submitted_answers: AnswerItem[];
  correct_answers: (AnswerItem & { marks: number })[];
}

export interface QuizAttempts {
  quiz: {
    id: string;
    title: string;
    slug: string;
    total_marks: number;
    total_questions: number;
  };
  stats: {
    total_attempts: number;
    average_score: string;
    highest_score: number;
    lowest_score: number;
  };
  attempts: Attempt[];
}

export interface MyAttempt {
  id: string;
  quiz: { id: string; title: string; description?: string | null };
  score: number;
  submittedAt: string;
}

export interface OverallRanking {
  rank: number;
  user: { id: string; full_name: string };
  stats: { total_score: number; quizzes_attempted: number };
}

export interface OverallLeaderboard {
  rankings: OverallRanking[];
  stats: { total_quizzes: number };
  pagination: { page: number; totalPages: number; totalUsers: number };
}

export interface CategoryWithQuizzes {
  category: Category;
  quizzes: QuizSummary[];
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}
