import React, { useMemo } from 'react';
import { Heart } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useQuizzes } from '../api/queries';
import { useSessionUser } from '../api/session';
import { EmptyState } from '../components/EmptyState';
import { GuestPrompt } from '../components/GuestPrompt';
import { QueryState } from '../components/QueryState';
import { QuizList } from '../components/QuizList';
import { Text } from '../components/Text';
import { useRefresh } from '../features/use-refresh';
import { useTranslation } from '../i18n/useTranslation';
import { useTabBarSpace } from '../navigation/TabBar';

export function SavedScreen() {
  const { t } = useTranslation();
  const user = useSessionUser();
  const bottomSpace = useTabBarSpace();
  const query = useQuizzes(Boolean(user));
  const { refreshing, onRefresh } = useRefresh(query.refetch);
  const saved = useMemo(
    () => (query.data ?? []).filter(quiz => quiz.is_favorite),
    [query.data],
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <Text
        weight="bold"
        accessibilityRole="header"
        className="px-4 pt-4 text-2xl text-brand"
      >
        {t('saved.title')}
      </Text>
      {!user ? (
        <GuestPrompt />
      ) : !query.data ? (
        <QueryState query={query} errorTitle={t('quizBrowser.loadError')} />
      ) : (
        <QuizList
          quizzes={saved}
          refreshing={refreshing}
          onRefresh={onRefresh}
          bottomSpace={bottomSpace}
          empty={
            <EmptyState
              icon={Heart}
              title={t('saved.emptyTitle')}
              text={t('saved.emptyText')}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}
