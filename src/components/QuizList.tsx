import React from 'react';
import { FlatList, RefreshControl, View } from 'react-native';

import { useSessionUser } from '../api/session';
import type { QuizSummary } from '../api/types';
import { useQuizActions } from '../features/use-quiz-actions';
import { useUserDrafts } from '../store/drafts';
import { useTheme } from '../theme/ThemeProvider';
import { QuizCard } from './QuizCard';

interface Props {
  quizzes: QuizSummary[];
  header?: React.ReactElement;
  empty: React.ReactElement;
  refreshing: boolean;
  onRefresh: () => void;
  /** Free room at the end of the list. */
  bottomSpace?: number;
}

const Gap = () => <View className="h-4" />;

export function QuizList({
  quizzes,
  header,
  empty,
  refreshing,
  onRefresh,
  bottomSpace = 32,
}: Props) {
  const { colors } = useTheme();
  const drafts = useUserDrafts(useSessionUser()?.id);
  const { openQuiz, toggleFavorite } = useQuizActions();
  return (
    <FlatList
      data={quizzes}
      keyExtractor={quiz => quiz.id}
      renderItem={({ item }) => (
        <QuizCard
          quiz={item}
          inProgress={Boolean(drafts[item.id])}
          onOpen={openQuiz}
          onToggleFavorite={toggleFavorite}
        />
      )}
      ItemSeparatorComponent={Gap}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      contentContainerStyle={{ padding: 16, paddingBottom: bottomSpace }}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={4}
      windowSize={7}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[colors.accent]}
          tintColor={colors.accent}
          progressBackgroundColor={colors.surface}
        />
      }
    />
  );
}
