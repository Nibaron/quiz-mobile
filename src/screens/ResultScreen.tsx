import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  Dumbbell,
  PartyPopper,
  Share2,
  SearchX,
  Trophy,
} from 'lucide-react-native';
import Share from 'react-native-share';
import ViewShot from 'react-native-view-shot';

import { useQuiz, useQuizAttempts } from '../api/queries';
import { useSessionUser } from '../api/session';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chips } from '../components/Chips';
import { EmptyState } from '../components/EmptyState';
import { GuestPrompt } from '../components/GuestPrompt';
import { OPTION_LETTERS, OptionRow } from '../components/OptionRow';
import { QueryState } from '../components/QueryState';
import { ScoreRing } from '../components/ScoreRing';
import { StatBox } from '../components/StatBox';
import { Text } from '../components/Text';
import { buildResult, type QuizResult } from '../features/completed-quizzes';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import { saveCompletedQuiz } from '../store/practice';
import { showToast } from '../store/toast';
import type { AnswerStatus, ReviewedQuestion } from '../utils/score';

type Props = NativeStackScreenProps<RootParams, 'Result'>;
type Filter = 'all' | AnswerStatus;

const FILTERS: Filter[] = ['all', 'correct', 'wrong', 'skipped'];
const TONES = {
  correct: 'success',
  wrong: 'danger',
  skipped: 'warning',
} as const;

const messageFor = (percent: number) => {
  if (percent >= 80) return 'excellent';
  return percent >= 50 ? 'good' : 'practice';
};

const ReviewCard = React.memo(function AnswerReviewCard({
  question,
  number,
}: {
  question: ReviewedQuestion;
  number: number;
}) {
  const { t } = useTranslation();
  return (
    <Card className="mt-3 gap-3">
      <View className="flex-row items-center justify-between">
        <Text weight="semibold" className="text-sm text-muted">
          {t('review.questionNumber', { number })}
        </Text>
        <Badge
          tone={TONES[question.status]}
          text={t(`review.${question.status}`)}
        />
      </View>
      <Text weight="semibold" className="text-lg text-brand">
        {question.question}
      </Text>
      <View className="gap-2">
        {question.options.map((option, index) => (
          <OptionRow
            key={option}
            letter={OPTION_LETTERS[index] ?? String(index + 1)}
            text={option}
            state={
              option === question.correctAnswer
                ? 'correct'
                : option === question.submittedAnswer
                ? 'wrong'
                : 'idle'
            }
          />
        ))}
      </View>
      {question.status === 'skipped' && (
        <Text className="text-sm text-warning">{t('review.notAnswered')}</Text>
      )}
    </Card>
  );
});

function Summary({
  title,
  result,
  onLeaderboard,
  onPractice,
}: {
  title: string;
  result: QuizResult;
  onLeaderboard: () => void;
  onPractice: () => void;
}) {
  const { t, n } = useTranslation();
  const shot = useRef<React.ComponentRef<typeof ViewShot>>(null);
  const [sharing, setSharing] = useState(false);
  const { mine, percent, totalMarks, players } = result;
  const message = messageFor(percent);

  const share = async () => {
    setSharing(true);
    try {
      const uri = await shot.current?.capture?.();
      if (!uri) throw new Error('No picture');
      await Share.open({
        url: uri.startsWith('file://') ? uri : `file://${uri}`,
        type: 'image/png',
        message: t('result.shareMessage', { title, percent: n(percent) }),
        failOnCancel: false,
      });
    } catch {
      showToast(t('result.shareError'), 'error');
    } finally {
      setSharing(false);
    }
  };

  return (
    <View className="gap-3">
      {/* This part is the picture that gets shared */}
      <ViewShot ref={shot} options={{ format: 'png', quality: 1 }}>
        <View
          collapsable={false}
          className="items-center gap-1 rounded-2xl bg-soft p-5"
        >
          <Text weight="semibold" className="text-center text-lg text-brand">
            {title}
          </Text>
          <View className="my-3">
            <ScoreRing percent={percent} />
          </View>
          <Text weight="bold" className="text-center text-xl text-brand">
            {t(`result.${message}Title`)}
          </Text>
          <Text className="text-center text-brand">
            {t('result.scored', { marks: mine.score, total: totalMarks })}
          </Text>
          <View className="mt-3 flex-row gap-2">
            <StatBox value={n(mine.correct)} label={t('result.correct')} />
            <StatBox value={n(mine.wrong)} label={t('result.wrong')} />
            <StatBox value={n(mine.skipped)} label={t('result.skipped')} />
          </View>
          <Text weight="medium" className="mt-3 text-sm text-brand">
            {t('result.rank', { rank: mine.rank, total: players })}
          </Text>
        </View>
      </ViewShot>

      <Button
        testID="result-leaderboard"
        title={t('result.viewLeaderboard')}
        icon={Trophy}
        onPress={onLeaderboard}
      />
      <View className="flex-row gap-3">
        <Button
          testID="result-practice"
          title={t('result.practice')}
          icon={Dumbbell}
          variant="outline"
          onPress={onPractice}
          className="flex-1"
        />
        <Button
          testID="result-share"
          title={t('result.share')}
          icon={Share2}
          variant="outline"
          busy={sharing}
          onPress={share}
          className="flex-1"
        />
      </View>
    </View>
  );
}

export function ResultScreen({ route, navigation }: Props) {
  const { quizId } = route.params;
  const { t, n } = useTranslation();
  const user = useSessionUser();
  const quiz = useQuiz(quizId);
  const attempts = useQuizAttempts(quizId);
  const [filter, setFilter] = useState<Filter>('all');

  const result = useMemo(
    () =>
      user && quiz.data && attempts.data
        ? buildResult(user.id, quiz.data, attempts.data)
        : undefined,
    [user, quiz.data, attempts.data],
  );

  // Seen once, the quiz can be practised without internet
  useEffect(() => {
    if (user && quiz.data && result) {
      saveCompletedQuiz(user.id, quiz.data, result.questions);
    }
  }, [user, quiz.data, result]);

  if (!user) return <GuestPrompt />;
  if (result === undefined) {
    return (
      <QueryState
        query={quiz.data ? attempts : quiz}
        errorTitle={t('result.loadError')}
      />
    );
  }
  if (result === null) {
    // Just submitted: the new attempt may still be on its way
    if (attempts.isFetching) {
      return (
        <QueryState
          query={{ ...attempts, data: undefined }}
          errorTitle={t('result.loadError')}
        />
      );
    }
    return (
      <EmptyState
        title={t('result.notTakenTitle')}
        text={t('result.notTakenText')}
        action={
          user.role === 'user'
            ? {
                title: t('result.startQuiz'),
                onPress: () => navigation.replace('Quiz', route.params),
              }
            : undefined
        }
      />
    );
  }

  const numbers = new Map(
    result.questions.map((question, index) => [question.id, index + 1]),
  );
  const visible =
    filter === 'all'
      ? result.questions
      : result.questions.filter(question => question.status === filter);

  return (
    <FlatList
      data={visible}
      keyExtractor={question => question.id}
      renderItem={({ item }) => (
        <ReviewCard question={item} number={numbers.get(item.id) ?? 0} />
      )}
      contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
      ListHeaderComponent={
        <View className="gap-4">
          <Summary
            title={quiz.data?.title ?? route.params.title}
            result={result}
            onLeaderboard={() =>
              navigation.navigate('Leaderboard', route.params)
            }
            onPractice={() => navigation.navigate('Practice', route.params)}
          />
          <View>
            <Text weight="bold" className="text-xl text-brand">
              {t('result.reviewTitle')}
            </Text>
            <Text className="text-sm text-muted">
              {t('result.reviewSubtitle')}
            </Text>
          </View>
          <Chips
            label={t('result.filterLabel')}
            value={filter}
            onChange={setFilter}
            options={FILTERS.map(key => ({
              key,
              label: `${t(`result.${key}`)} (${n(
                key === 'all' ? result.questions.length : result.mine[key],
              )})`,
            }))}
          />
        </View>
      }
      ListEmptyComponent={
        <EmptyState
          icon={filter === 'wrong' ? PartyPopper : SearchX}
          title={t(
            filter === 'wrong' ? 'result.noWrongTitle' : 'result.nothingTitle',
          )}
        />
      }
    />
  );
}
