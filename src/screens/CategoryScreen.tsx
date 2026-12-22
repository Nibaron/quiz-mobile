import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SearchX } from 'lucide-react-native';

import { useCategory } from '../api/queries';
import { useSessionUser } from '../api/session';
import { Card } from '../components/Card';
import { Chips } from '../components/Chips';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import { QueryState } from '../components/QueryState';
import { QuizList } from '../components/QuizList';
import { SearchBox } from '../components/SearchBox';
import { Text } from '../components/Text';
import { useRefresh } from '../features/use-refresh';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import {
  categoryText,
  filterByStatus,
  searchQuizzes,
  type StatusFilter,
} from '../utils/quizzes';
import { percentOf } from '../utils/score';

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'quizBrowser.all' },
  { key: 'pending', label: 'quizBrowser.notAttempted' },
  { key: 'completed', label: 'quizBrowser.completed' },
];

export function CategoryScreen({
  route,
}: NativeStackScreenProps<RootParams, 'Category'>) {
  const { t, n } = useTranslation();
  const user = useSessionUser();
  const query = useCategory(route.params.slug);
  const { refreshing, onRefresh } = useRefresh(query.refetch);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [search, setSearch] = useState('');

  const all = useMemo(() => query.data?.quizzes ?? [], [query.data]);
  const visible = useMemo(
    () => searchQuizzes(filterByStatus(all, filter), search),
    [all, filter, search],
  );

  if (!query.data) {
    return (
      <QueryState query={query} errorTitle={t('quizBrowser.loadError')} />
    );
  }

  const { category } = query.data;
  const { name, description } = categoryText(category, t);
  const header = (
    <View className="mb-4 gap-4">
      <Card className="gap-1 border-soft bg-soft">
        <Text className="text-4xl leading-[52px]">{category.icon}</Text>
        <Text weight="bold" className="text-2xl text-brand">
          {name}
        </Text>
        <Text className="text-brand">
          {description || t('categoryPage.subtitle')}
        </Text>
        {user && category.quiz_count > 0 && (
          <View className="mt-2 gap-1">
            <Text weight="medium" className="text-sm text-brand">
              {t('categoryCard.completedOf', {
                completed: category.completed_count,
                total: category.quiz_count,
              })}
            </Text>
            <ProgressBar
              value={percentOf(category.completed_count, category.quiz_count)}
              className="bg-surface"
            />
          </View>
        )}
      </Card>
      <SearchBox
        value={search}
        onChange={setSearch}
        placeholder={t('quizBrowser.search')}
      />
      {user && (
        <Chips
          label={t('quizBrowser.filterLabel')}
          value={filter}
          onChange={setFilter}
          options={FILTERS.map(item => ({
            key: item.key,
            label: `${t(item.label)} (${n(
              filterByStatus(all, item.key).length,
            )})`,
          }))}
        />
      )}
    </View>
  );

  return (
    <QuizList
      quizzes={visible}
      header={header}
      refreshing={refreshing}
      onRefresh={onRefresh}
      empty={
        all.length === 0 ? (
          <EmptyState
            title={t('quizBrowser.noQuizzesTitle')}
            text={t('categoryPage.empty')}
          />
        ) : (
          <EmptyState
            icon={SearchX}
            title={t('quizBrowser.noMatchTitle')}
            text={t('quizBrowser.noMatchText')}
          />
        )
      }
    />
  );
}
