import type { Category, QuizSummary } from '../api/types';
import type { Translate } from '../i18n/useTranslation';

export const searchQuizzes = (quizzes: QuizSummary[], text: string) => {
  const term = text.trim().toLowerCase();
  if (!term) return quizzes;
  return quizzes.filter(
    quiz =>
      quiz.title.toLowerCase().includes(term) ||
      quiz.description?.toLowerCase().includes(term),
  );
};

export type StatusFilter = 'all' | 'pending' | 'completed';

export const filterByStatus = (quizzes: QuizSummary[], filter: StatusFilter) =>
  filter === 'all'
    ? quizzes
    : quizzes.filter(quiz => quiz.is_attempted === (filter === 'completed'));

/** The API's "Others" group is not a real category, so its text is translated here. */
export const categoryText = (
  category: Pick<Category, 'id' | 'name' | 'description'>,
  t: Translate,
) =>
  category.id === 'uncategorized'
    ? { name: t('common.others'), description: t('common.othersDescription') }
    : { name: category.name, description: category.description ?? '' };
