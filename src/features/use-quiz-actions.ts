import { useCallback } from 'react';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useToggleFavorite } from '../api/queries';
import { useSessionUser } from '../api/session';
import type { QuizSummary } from '../api/types';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import { showToast } from '../store/toast';

/** What tapping a quiz or its heart does, the same in every list. */
export function useQuizActions() {
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const user = useSessionUser();
  const { t } = useTranslation();
  const { mutate } = useToggleFavorite(() =>
    showToast(t('quizCard.saveError'), 'error'),
  );

  const openQuiz = useCallback(
    (quiz: Pick<QuizSummary, 'id' | 'title' | 'is_attempted'>) => {
      const params = { quizId: quiz.id, title: quiz.title };
      if (!user) navigation.navigate('Login', { next: params });
      else if (quiz.is_attempted) navigation.navigate('Result', params);
      else navigation.navigate('Quiz', params);
    },
    [navigation, user],
  );

  const toggleFavorite = useCallback(
    (quiz: QuizSummary) => mutate({ id: quiz.id, saved: !quiz.is_favorite }),
    [mutate],
  );

  return {
    openQuiz,
    toggleFavorite: user?.role === 'user' ? toggleFavorite : undefined,
  };
}
