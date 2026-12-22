import React, { useMemo } from 'react';
import { FlatList, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Trophy } from 'lucide-react-native';

import { useQuizAttempts } from '../api/queries';
import { useSessionUser } from '../api/session';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { QueryState } from '../components/QueryState';
import { RankRow } from '../components/RankRow';
import { StatBox } from '../components/StatBox';
import { Text } from '../components/Text';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import { rankAttempts } from '../utils/score';

export function LeaderboardScreen({
  route,
}: NativeStackScreenProps<RootParams, 'Leaderboard'>) {
  const { t, n } = useTranslation();
  const user = useSessionUser();
  const query = useQuizAttempts(route.params.quizId);
  const ranked = useMemo(
    () => rankAttempts(query.data?.attempts ?? []),
    [query.data],
  );

  if (!query.data) {
    return (
      <QueryState query={query} errorTitle={t('leaderboard.loadError')} />
    );
  }

  const { quiz, stats } = query.data;
  const mine = ranked.find(attempt => attempt.user.id === user?.id);

  return (
    <FlatList
      data={ranked}
      keyExtractor={attempt => attempt.id}
      renderItem={({ item }) => (
        <RankRow
          rank={item.rank}
          name={item.user.full_name}
          avatar={item.user.avatar}
          detail={t('leaderboard.rowStats', {
            correct: item.correct,
            wrong: item.wrong,
          })}
          score={n(item.score)}
          isMe={item.user.id === user?.id}
        />
      )}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      ListHeaderComponent={
        <View className="mb-2 gap-3">
          <Card className="gap-3 border-soft bg-soft">
            <Text weight="bold" className="text-xl text-brand">
              {quiz.title}
            </Text>
            <View className="flex-row gap-2">
              <StatBox
                value={n(ranked.length)}
                label={t('leaderboard.players')}
              />
              <StatBox
                value={`${n(stats.highest_score)}/${n(quiz.total_marks)}`}
                label={t('leaderboard.topScore')}
              />
              <StatBox
                value={n(Math.round(Number(stats.average_score)))}
                label={t('leaderboard.average')}
              />
            </View>
          </Card>
          {mine && (
            <Text weight="semibold" className="text-center text-brand">
              {t('leaderboard.yourPosition')}: #{n(mine.rank)}{' '}
              {t('leaderboard.outOf', { count: ranked.length })}
            </Text>
          )}
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          icon={Trophy}
          title={t('leaderboard.noOneTitle')}
          text={t('leaderboard.noOneText')}
        />
      }
    />
  );
}
