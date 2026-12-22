import React from 'react';
import { Pressable, View } from 'react-native';
import { CircleCheck, Heart, Users } from 'lucide-react-native';

import type { QuizSummary } from '../api/types';
import { useTranslation } from '../i18n/useTranslation';
import { useTheme } from '../theme/ThemeProvider';
import { Badge } from './Badge';
import { Cover } from './Cover';
import { IconButton } from './IconButton';
import { Text } from './Text';

interface Props {
  quiz: QuizSummary;
  inProgress: boolean;
  onOpen: (quiz: QuizSummary) => void;
  /** Leave out for guests and admins, who cannot save quizzes. */
  onToggleFavorite?: (quiz: QuizSummary) => void;
}

export const QuizCard = React.memo(function QuizListCard({
  quiz,
  inProgress,
  onOpen,
  onToggleFavorite,
}: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  return (
    <Pressable
      testID={`quiz-${quiz.slug}`}
      accessibilityRole="button"
      accessibilityLabel={quiz.title}
      onPress={() => onOpen(quiz)}
      className="overflow-hidden rounded-2xl border border-line bg-surface active:opacity-90"
    >
      <Cover slug={quiz.slug} title={quiz.title} />
      {onToggleFavorite && (
        <View className="absolute right-2 top-2 rounded-full bg-black/35">
          <IconButton
            testID={`favorite-${quiz.slug}`}
            icon={Heart}
            label={t(quiz.is_favorite ? 'quizCard.unsave' : 'quizCard.save')}
            color="#FFFFFF"
            fill={quiz.is_favorite ? '#FFFFFF' : 'none'}
            onPress={() => onToggleFavorite(quiz)}
          />
        </View>
      )}
      <View className="gap-1 p-4">
        <Text weight="bold" className="text-lg text-brand" numberOfLines={2}>
          {quiz.title}
        </Text>
        {quiz.description ? (
          <Text className="text-sm text-muted" numberOfLines={2}>
            {quiz.description}
          </Text>
        ) : null}
        <View className="mt-2 flex-row flex-wrap items-center gap-2">
          <Badge
            text={t('quizCard.questions', { count: quiz.total_questions })}
          />
          {quiz.is_attempted ? (
            <View className="flex-row items-center gap-1">
              <CircleCheck size={16} color={colors.success} />
              <Text weight="medium" className="text-sm text-success">
                {t('quizCard.completed')}
              </Text>
            </View>
          ) : (
            inProgress && <Badge tone="warning" text={t('quizCard.continue')} />
          )}
          <View className="ml-auto flex-row items-center gap-1">
            <Users size={14} color={colors.muted} />
            <Text className="text-sm text-muted">
              {quiz.total_attempts > 0
                ? t('quizCard.participants', { count: quiz.total_attempts })
                : t('quizCard.beFirst')}
            </Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
});
