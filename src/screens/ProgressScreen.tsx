import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  BookOpenCheck,
  ChevronRight,
  CloudCheck,
  CloudDownload,
  Dumbbell,
  Trophy,
  type LucideIcon,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useMyAttempts, useOverallLeaderboard } from '../api/queries';
import { useSessionUser } from '../api/session';
import type { MyAttempt } from '../api/types';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { GuestPrompt } from '../components/GuestPrompt';
import { QueryState } from '../components/QueryState';
import { StatBox } from '../components/StatBox';
import { Text } from '../components/Text';
import { downloadCompletedQuiz } from '../features/completed-quizzes';
import { useRefresh } from '../features/use-refresh';
import { useTranslation } from '../i18n/useTranslation';
import { useTabBarSpace } from '../navigation/TabBar';
import { readOfflineQuiz, usePractice } from '../store/practice';
import { showToast } from '../store/toast';
import { useTheme } from '../theme/ThemeProvider';
import { currentStreak, dayKey } from '../utils/streak';

function LinkRow({
  icon: Icon,
  title,
  text,
  disabled,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  disabled?: boolean;
  onPress: () => void;
  testID?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center gap-3 rounded-2xl border border-line bg-surface p-4 active:bg-soft ${
        disabled ? 'opacity-60' : ''
      }`}
    >
      <View className="h-11 w-11 items-center justify-center rounded-full bg-soft">
        <Icon size={22} color={colors['accent-text']} />
      </View>
      <View className="flex-1">
        <Text weight="semibold" className="text-brand">
          {title}
        </Text>
        <Text className="text-sm text-muted">{text}</Text>
      </View>
      <ChevronRight size={20} color={colors.muted} />
    </Pressable>
  );
}

interface HistoryRow {
  quizId: string;
  title: string;
  /** Missing for a row that only comes from the phone's own copy. */
  attempt?: MyAttempt;
}

/** Saves every completed quiz on the phone, one after another. */
function DownloadAll({
  userId,
  attempts,
}: {
  userId: string;
  attempts: MyAttempt[];
}) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { offline } = usePractice(userId);
  const [done, setDone] = useState<number | null>(null);
  const missing = attempts.filter(attempt => !offline[attempt.quiz.id]);

  if (done === null && missing.length === 0) {
    return (
      <View className="flex-row items-center gap-2 px-1">
        <CloudCheck size={18} color={colors.success} />
        <Text className="flex-1 text-sm text-muted">
          {t('progress.downloaded')}
        </Text>
      </View>
    );
  }

  const download = async () => {
    let failed = false;
    for (const [index, attempt] of missing.entries()) {
      setDone(index + 1);
      try {
        await downloadCompletedQuiz(userId, attempt.quiz.id);
      } catch {
        failed = true;
        break;
      }
    }
    setDone(null);
    if (failed) showToast(t('progress.downloadError'), 'error');
  };

  return (
    <Button
      testID="download-all"
      title={
        done === null
          ? t('progress.download')
          : t('progress.downloading', {
              done,
              total: Math.max(missing.length, done),
            })
      }
      icon={CloudDownload}
      variant="outline"
      busy={done !== null}
      onPress={download}
    />
  );
}

export function ProgressScreen() {
  const bottomSpace = useTabBarSpace();
  const { t, n, date } = useTranslation();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const user = useSessionUser();
  const query = useMyAttempts();
  const overall = useOverallLeaderboard();
  const { mistakes, days, offline } = usePractice(user?.id);
  const { refreshing, onRefresh } = useRefresh(() =>
    Promise.all([query.refetch(), overall.refetch()]),
  );

  const userId = user?.id;
  const attempts = useMemo(() => query.data ?? [], [query.data]);
  // Without a loaded history (offline), practice still works from the saved copies
  const rows = useMemo<HistoryRow[]>(() => {
    if (query.data) {
      return query.data.map(attempt => ({
        quizId: attempt.quiz.id,
        title: attempt.quiz.title,
        attempt,
      }));
    }
    if (!userId) return [];
    return Object.keys(offline).flatMap(quizId => {
      const saved = readOfflineQuiz(userId, quizId);
      return saved ? [{ quizId, title: saved.title }] : [];
    });
  }, [query.data, offline, userId]);
  const streak = useMemo(
    () =>
      currentStreak([
        ...days,
        ...attempts.map(attempt => dayKey(attempt.submittedAt)),
      ]),
    [days, attempts],
  );

  const title = (
    <Text
      weight="bold"
      accessibilityRole="header"
      className="text-2xl text-brand"
    >
      {t('progress.title')}
    </Text>
  );

  const mistakeCount = Object.keys(mistakes).length;
  if (!user || (!query.data && rows.length === 0 && mistakeCount === 0)) {
    return (
      <SafeAreaView edges={['top']} style={{ flex: 1, padding: 16 }}>
        {title}
        {user ? (
          <QueryState query={query} errorTitle={t('progress.loadError')} />
        ) : (
          <GuestPrompt />
        )}
      </SafeAreaView>
    );
  }

  const loaded = Boolean(query.data);
  const totalScore = attempts.reduce((sum, item) => sum + item.score, 0);
  const rank = overall.data?.rankings.find(
    ranking => ranking.user.id === user.id,
  )?.rank;

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <FlatList
        data={rows}
        keyExtractor={row => row.quizId}
        contentContainerStyle={{ padding: 16, paddingBottom: bottomSpace }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
            progressBackgroundColor={colors.surface}
          />
        }
        ListHeaderComponent={
          <View className="mb-2 gap-4">
            {title}
            <Card className="flex-row gap-2 border-soft bg-soft p-3">
              <StatBox
                value={`${n(streak)}${streak > 0 ? ' 🔥' : ''}`}
                label={t('progress.streak')}
              />
              <StatBox
                value={loaded ? n(attempts.length) : '-'}
                label={t('progress.completed')}
              />
              <StatBox
                value={loaded ? n(totalScore) : '-'}
                label={t('progress.totalScore')}
              />
              <StatBox
                value={rank ? `#${n(rank)}` : '-'}
                label={t('progress.rank')}
              />
            </Card>
            <LinkRow
              testID="overall"
              icon={Trophy}
              title={t('progress.overall')}
              text={t('progress.overallText')}
              onPress={() => navigation.navigate('OverallLeaderboard')}
            />

            <View>
              <Text weight="bold" className="text-xl text-brand">
                {t('progress.practiceTitle')}
              </Text>
              <Text className="text-sm text-muted">
                {t('progress.practiceText')}
              </Text>
            </View>
            <LinkRow
              testID="mistakes"
              icon={Dumbbell}
              title={t('progress.mistakes')}
              text={
                mistakeCount > 0
                  ? t('progress.mistakesCount', { count: mistakeCount })
                  : t('progress.mistakesNone')
              }
              disabled={mistakeCount === 0}
              onPress={() =>
                navigation.navigate('Practice', { mistakes: true })
              }
            />
            {attempts.length > 0 && (
              <DownloadAll userId={user.id} attempts={attempts} />
            )}

            <Text weight="bold" className="text-xl text-brand">
              {t(loaded ? 'progress.historyTitle' : 'progress.savedTitle')}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const { attempt, ...params } = item;
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate(attempt ? 'Result' : 'Practice', params)
              }
              className="mt-2 flex-row items-center gap-2 rounded-2xl border border-line bg-surface py-2 pl-4 pr-2 active:bg-soft"
            >
              <View className="flex-1">
                <Text
                  weight="semibold"
                  className="text-brand"
                  numberOfLines={2}
                >
                  {item.title}
                </Text>
                {attempt && (
                  <Text className="text-sm text-muted">
                    {t('progress.marks', { count: attempt.score })} ·{' '}
                    {date(attempt.submittedAt)}
                  </Text>
                )}
              </View>
              <Button
                title={t('progress.practise')}
                variant="ghost"
                onPress={() => navigation.navigate('Practice', params)}
              />
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon={BookOpenCheck}
            title={t('progress.historyEmptyTitle')}
            text={t('progress.historyEmptyText')}
            action={{
              title: t('common.browseCategories'),
              onPress: () => navigation.navigate('Tabs', { screen: 'Home' }),
            }}
          />
        }
      />
    </SafeAreaView>
  );
}
