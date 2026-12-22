import { api } from './client';
import type { SessionUser } from './session';
import type {
  Category,
  CategoryWithQuizzes,
  MyAttempt,
  OverallLeaderboard,
  QuizAttempts,
  QuizDetail,
  QuizSummary,
  Tokens,
  UserProfile,
} from './types';

interface Envelope<T> {
  data: T;
}

const get = async <T>(url: string, params?: object) =>
  (await api.get<Envelope<T>>(url, { params })).data.data;

const key = encodeURIComponent;

export const fetchCategories = () => get<Category[]>('/categories');
export const fetchCategory = (slug: string) =>
  get<CategoryWithQuizzes>(`/categories/${key(slug)}`);
export const fetchQuizzes = () => get<QuizSummary[]>('/quizzes');
export const fetchQuiz = (quizId: string) =>
  get<QuizDetail>(`/quizzes/${key(quizId)}`);
export const fetchQuizAttempts = (quizId: string) =>
  get<QuizAttempts>(`/quizzes/${key(quizId)}/attempts`);
export const fetchMyAttempts = () => get<MyAttempt[]>('/quizzes/attempts');
export const fetchOverallLeaderboard = (page = 1, limit = 50) =>
  get<OverallLeaderboard>('/quizzes/leaderboard', { page, limit });
export const fetchProfile = () => get<UserProfile>('/users/me');

/** answers: question id to the text of the chosen option ("" when skipped). */
export const submitAttempt = (
  quizId: string,
  answers: Record<string, string>,
) => api.post(`/quizzes/${key(quizId)}/attempt`, { answers });

export const setFavorite = (quizId: string, saved: boolean) =>
  saved
    ? api.put(`/quizzes/${key(quizId)}/favorite`)
    : api.delete(`/quizzes/${key(quizId)}/favorite`);

export const login = async (email: string, password: string) =>
  (
    await api.post<Envelope<{ user: SessionUser; tokens: Tokens }>>(
      '/auth/login',
      { email, password },
      { skipAuth: true },
    )
  ).data.data;

export const register = (input: {
  full_name: string;
  email: string;
  password: string;
}) => api.post('/auth/register', input, { skipAuth: true });

export const updateProfile = async (full_name: string) =>
  (await api.patch<Envelope<UserProfile>>('/users/me', { full_name })).data
    .data;

export const changePassword = (currentPassword: string, newPassword: string) =>
  api.patch('/users/me/password', { currentPassword, newPassword });

export const updateAvatar = async (avatar: string) =>
  (await api.put<Envelope<UserProfile>>('/users/me/avatar', { avatar })).data
    .data;

export const removeAvatar = async () =>
  (await api.delete<Envelope<UserProfile>>('/users/me/avatar')).data.data;
