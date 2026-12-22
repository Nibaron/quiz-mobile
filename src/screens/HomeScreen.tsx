import React, { useMemo, useState } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronRight, Languages, Play, SearchX } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCategories, useQuizzes } from '../api/queries';
import { useSessionUser } from '../api/session';
import type { Category } from '../api/types';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import { QueryState } from '../components/QueryState';
import { QuizCard } from '../components/QuizCard';
import { SearchBox } from '../components/SearchBox';
import { Text } from '../components/Text';
import { refreshReminderLanguage } from '../features/reminder';
import { useQuizActions } from '../features/use-quiz-actions';
import { useRefresh } from '../features/use-refresh';
import { useTranslation } from '../i18n/useTranslation';
import { useTabBarSpace } from '../navigation/TabBar';
import type { RootParams } from '../navigation/types';
import { useUserDrafts } from '../store/drafts';
import { useSettings } from '../store/settings';
import { useTheme } from '../theme/ThemeProvider';
import { percentOf } from '../utils/score';
import { categoryText, searchQuizzes } from '../utils/quizzes';

const LOGO = require('../assets/logo.png');
const MAX_RESULTS = 20;

function LanguageButton() {
  const { t, lang } = useTranslation();
  const { colors } = useTheme();
  const setLang = useSettings(state => state.setLang);
  const next = lang === 'bn' ? 'en' : 'bn';
  return (
    <Pressable
      testID="language"
      accessibilityRole="button"
      accessibilityLabel={t('common.language')}
      onPress={() => {
        setLang(next);
        refreshReminderLanguage();
      }}
      className="h-11 flex-row items-center gap-2 rounded-full border border-line bg-surface px-4 active:bg-soft"
    >
      <Languages size={18} color={colors['accent-text']} />
      <Text weight="semibold" className="text-sm text-accent-text">
        {next.toUpperCase()}
      </Text>
    </Pressable>
  );
}

function Hero({ categories }: { categories: Category[] }) {
  const { t, n } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const user = useSessionUser();
  const total = categories.reduce((sum, item) => sum + item.quiz_count, 0);
  const done = categories.reduce((sum, item) => sum + item.completed_count, 0);

  if (!user) {
    return (
      <Card className="gap-1 border-soft bg-soft">
        <Text weight="display" className="text-3xl text-brand">
          {t('home.guestTitle')}
        </Text>
        <Text className="text-brand">{t('home.guestText')}</Text>
        <View className="mt-3 flex-row gap-3">
          <Button
            testID="home-sign-in"
            title={t('auth.signIn')}
            onPress={() => navigation.navigate('Login')}
            className="flex-1"
          />
          <Button
            title={t('auth.createOne')}
            variant="outline"
            onPress={() => navigation.navigate('Register')}
            className="flex-1"
          />
        </View>
      </Card>
    );
  }

  const percent = percentOf(done, total);
  const remaining = total - done;
  return (
    <Card className="gap-1 border-soft bg-soft">
      <Text className="text-brand">{t('welcome.back')}</Text>
      <Text weight="bold" className="text-2xl text-brand" numberOfLines={1}>
        {user.full_name}
      </Text>
      <Text className="text-brand">
        {remaining > 0
          ? t('welcome.waiting', { count: remaining })
          : t('welcome.allDone')}
      </Text>
      <View className="mt-3 flex-row justify-between">
        <Text weight="medium" className="text-sm text-brand">
          {t('welcome.progress')}
        </Text>
        <Text weight="semibold" className="text-sm text-brand">
          {n(done)}/{n(total)}
        </Text>
      </View>
      <ProgressBar value={percent} className="bg-surface" />
    </Card>
  );
}

function ContinueCard() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { openQuiz } = useQuizActions();
  const drafts = useUserDrafts(useSessionUser()?.id);
  const latest = Object.values(drafts)
    .filter(draft => Object.keys(draft.answers).length > 0)
    .sort((a, b) => b.updatedAt - a.updatedAt)[0];
  if (!latest) return null;
  return (
    <Pressable
      testID="continue"
      accessibilityRole="button"
      onPress={() =>
        openQuiz({ id: latest.quizId, title: latest.title, is_attempted: false })
      }
      className="flex-row items-center gap-3 rounded-2xl border border-accent bg-surface p-4 active:bg-soft"
    >
      <View className="h-11 w-11 items-center justify-center rounded-full bg-accent">
        <Play size={20} color="#FFFFFF" fill="#FFFFFF" />
      </View>
      <View className="flex-1">
        <Text className="text-sm text-muted">{t('home.continueTitle')}</Text>
        <Text weight="semibold" className="text-brand" numberOfLines={1}>
          {latest.title}
        </Text>
        <Text className="text-sm text-muted">
          {t('home.continueText', {
            answered: Object.keys(latest.answers).length,
            total: latest.total,
          })}
        </Text>
      </View>
      <ChevronRight size={20} color={colors.muted} />
    </Pressable>
  );
}

function CategoryCard({ category }: { category: Category }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const user = useSessionUser();
  const { name, description } = categoryText(category, t);
  return (
    <Pressable
      testID={`category-${category.slug}`}
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={() =>
        navigation.navigate('Category', { slug: category.slug, name })
      }
      className="flex-row items-center gap-4 rounded-2xl border border-line bg-surface p-4 active:bg-soft"
    >
      <View className="h-14 w-14 items-center justify-center rounded-2xl bg-soft">
        <Text className="text-2xl leading-9">{category.icon}</Text>
      </View>
      <View className="flex-1 gap-1">
        <Text weight="bold" className="text-lg text-brand">
          {name}
        </Text>
        <Text className="text-sm text-muted" numberOfLines={2}>
          {description || t('categoryCard.defaultDescription')}
        </Text>
        {user && category.quiz_count > 0 ? (
          <View className="gap-1">
            <Text weight="medium" className="text-sm text-accent-text">
              {t('categoryCard.completedOf', {
                completed: category.completed_count,
                total: category.quiz_count,
              })}
            </Text>
            <ProgressBar
              value={percentOf(category.completed_count, category.quiz_count)}
            />
          </View>
        ) : (
          <Text weight="medium" className="text-sm text-accent-text">
            {category.quiz_count > 0
              ? t('categoryCard.quizCount', { count: category.quiz_count })
              : t('categoryCard.comingSoon')}
          </Text>
        )}
      </View>
      <ChevronRight size={20} color={colors.muted} />
    </Pressable>
  );
}

function SearchResults({ text }: { text: string }) {
  const { t } = useTranslation();
  const quizzes = useQuizzes();
  const categories = useCategories().data ?? [];
  const drafts = useUserDrafts(useSessionUser()?.id);
  const { openQuiz, toggleFavorite } = useQuizActions();
  const term = text.trim().toLowerCase();

  const matches = useMemo(
    () => searchQuizzes(quizzes.data ?? [], text).slice(0, MAX_RESULTS),
    [quizzes.data, text],
  );
  const matchingCategories = categories.filter(category =>
    categoryText(category, t).name.toLowerCase().includes(term),
  );

  if (!quizzes.data) {
    return (
      <QueryState query={quizzes} errorTitle={t('quizBrowser.loadError')} />
    );
  }
  if (!matches.length && !matchingCategories.length) {
    return (
      <EmptyState
        icon={SearchX}
        title={t('home.noResults')}
        text={t('home.noMatchText')}
      />
    );
  }
  return (
    <View className="gap-4">
      {matchingCategories.map(category => (
        <CategoryCard key={category.id} category={category} />
      ))}
      {matches.map(quiz => (
        <QuizCard
          key={quiz.id}
          quiz={quiz}
          inProgress={Boolean(drafts[quiz.id])}
          onOpen={openQuiz}
          onToggleFavorite={toggleFavorite}
        />
      ))}
    </View>
  );
}

export function HomeScreen() {
  const bottomSpace = useTabBarSpace();
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [search, setSearch] = useState('');
  const query = useCategories();
  const { refreshing, onRefresh } = useRefresh(query.refetch);

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: bottomSpace, gap: 16 }}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.accent]}
            tintColor={colors.accent}
            progressBackgroundColor={colors.surface}
          />
        }
      >
        <View className="flex-row items-center gap-2">
          <Image source={LOGO} style={{ width: 40, height: 40 }} />
          <Text
            weight="display"
            className="flex-1 text-2xl text-brand"
            style={{ fontFamily: 'Jaro-Regular' }}
          >
            Quizzes
          </Text>
          <LanguageButton />
        </View>

        <SearchBox
          value={search}
          onChange={setSearch}
          placeholder={t('home.searchAll')}
        />

        {search.trim() ? (
          <SearchResults text={search} />
        ) : query.data ? (
          <>
            <Hero categories={query.data} />
            <ContinueCard />
            <View>
              <Text weight="bold" className="text-xl text-brand">
                {t('home.exploreTitle')}
              </Text>
              <Text className="text-sm text-muted">
                {t('home.exploreSubtitle')}
              </Text>
            </View>
            {query.data.map(category => (
              <CategoryCard key={category.id} category={category} />
            ))}
            {query.data.length === 0 && (
              <EmptyState
                title={t('home.noCategoriesTitle')}
                text={t('home.noCategoriesText')}
              />
            )}
          </>
        ) : (
          <QueryState query={query} errorTitle={t('home.loadError')} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
