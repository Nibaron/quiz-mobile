import React from 'react';
import { FlatList } from 'react-native';
import { Trophy } from 'lucide-react-native';

import { useOverallLeaderboard } from '../api/queries';
import { useSessionUser } from '../api/session';
import { EmptyState } from '../components/EmptyState';
import { QueryState } from '../components/QueryState';
import { RankRow } from '../components/RankRow';
import { Text } from '../components/Text';
import { useTranslation } from '../i18n/useTranslation';

export function OverallLeaderboardScreen() {
  const { t, n } = useTranslation();
  const user = useSessionUser();
  const query = useOverallLeaderboard();
  if (!query.data) {
    return (
      <QueryState query={query} errorTitle={t('leaderboard.loadError')} />
    );
  }
  return (
    <FlatList
      data={query.data.rankings}
      keyExtractor={ranking => ranking.user.id}
      renderItem={({ item }) => (
        <RankRow
          rank={item.rank}
          name={item.user.full_name}
          detail={t('progress.quizzesTaken', {
            count: item.stats.quizzes_attempted,
          })}
          score={n(item.stats.total_score)}
          isMe={item.user.id === user?.id}
        />
      )}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      ListHeaderComponent={
        <Text className="mb-2 text-muted">{t('progress.overallText')}</Text>
      }
      ListEmptyComponent={
        <EmptyState icon={Trophy} title={t('leaderboard.noOneTitle')} />
      }
    />
  );
}
