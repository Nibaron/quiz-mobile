import React, { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useMutation } from '@tanstack/react-query';
import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  LayoutGrid,
  ShieldAlert,
  X,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { errorMessage, statusOf } from '../api/client';
import { submitAttempt } from '../api/endpoints';
import { refreshAfterAttempt, useQuiz } from '../api/queries';
import { useSessionUser } from '../api/session';
import type { QuizDetail } from '../api/types';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { GuestPrompt } from '../components/GuestPrompt';
import { IconButton } from '../components/IconButton';
import { OPTION_LETTERS, OptionRow } from '../components/OptionRow';
import { ProgressBar } from '../components/ProgressBar';
import { QueryState } from '../components/QueryState';
import { Sheet } from '../components/Sheet';
import { Text } from '../components/Text';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import { prepareDraft, useDrafts, type Draft } from '../store/drafts';
import { showToast } from '../store/toast';

type Props = NativeStackScreenProps<RootParams, 'Quiz'>;

export function QuizScreen({ route, navigation }: Props) {
  const { t } = useTranslation();
  const user = useSessionUser();
  const query = useQuiz(route.params.quizId);
  const quiz = query.data;

  const renderBody = () => {
    if (!user) return <GuestPrompt />;
    if (!quiz) {
      return <QueryState query={query} errorTitle={t('quiz.loadError')} />;
    }
    if (user.role === 'admin') {
      return (
        <EmptyState
          icon={ShieldAlert}
          title={t('adminView.quizTitle')}
          text={t('quiz.adminText')}
        />
      );
    }
    if (quiz.user_attempt.attempted) {
      return (
        <EmptyState
          icon={CircleCheck}
          title={t('quiz.alreadyTitle')}
          text={t('quiz.alreadyText')}
          action={{
            title: t('quiz.viewResult'),
            onPress: () => navigation.replace('Result', route.params),
          }}
        />
      );
    }
    if (quiz.questions.length === 0) {
      return <EmptyState title={t('quiz.noQuestions')} />;
    }
    return (
      <QuizPlayer
        key={quiz.id}
        quiz={quiz}
        userId={user.id}
        onDone={() => navigation.replace('Result', route.params)}
      />
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View className="flex-row items-center px-2">
        <IconButton
          testID="quiz-exit"
          icon={X}
          label={t('quiz.exit')}
          onPress={() => navigation.goBack()}
        />
        <Text
          weight="semibold"
          numberOfLines={1}
          className="flex-1 pr-4 text-brand"
        >
          {quiz?.title ?? route.params.title}
        </Text>
      </View>
      {renderBody()}
    </SafeAreaView>
  );
}

interface PlayerProps {
  quiz: QuizDetail;
  userId: string;
  onDone: () => void;
}

function QuizPlayer({ quiz, userId, onDone }: PlayerProps) {
  const { t, n } = useTranslation();
  const save = useDrafts(state => state.save);
  const remove = useDrafts(state => state.remove);
  const [draft, setDraft] = useState(() =>
    prepareDraft(quiz, useDrafts.getState().byUser[userId]?.[quiz.id]),
  );
  const [resumed] = useState(() => Object.keys(draft.answers).length > 0);
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { questions } = quiz;
  const question = questions[draft.index];
  const selected = draft.answers[question.id];
  const answered = questions.filter(item => draft.answers[item.id]).length;
  const unanswered = questions.length - answered;
  const isLast = draft.index === questions.length - 1;

  // Saved on every change, so a phone call or a closed app loses nothing
  const change = (changes: Partial<Draft>) => {
    const next = { ...draft, ...changes, updatedAt: Date.now() };
    setDraft(next);
    if (Object.keys(next.answers).length > 0) save(userId, next);
  };
  const goTo = (index: number) => change({ index });

  const submit = useMutation({
    mutationFn: () =>
      submitAttempt(
        quiz.id,
        Object.fromEntries(
          questions.map(item => [item.id, draft.answers[item.id] ?? '']),
        ),
      ).catch(error => {
        // 409: already submitted. The first try got through but its answer was
        // lost on the way, or the quiz was taken on another device.
        if (statusOf(error) !== 409) throw error;
      }),
    onSuccess: () => {
      remove(userId, quiz.id);
      refreshAfterAttempt(quiz.id);
      setConfirmOpen(false);
      onDone();
    },
    onError: error =>
      showToast(
        errorMessage(error, t('quiz.submitError'), t('quiz.submitOffline')),
        'error',
      ),
  });

  return (
    <View className="flex-1">
      <View className="gap-2 px-4 pb-3">
        <View className="flex-row justify-between">
          <Text weight="semibold" className="text-sm text-accent-text">
            {t('quiz.questionOf', {
              current: draft.index + 1,
              total: questions.length,
            })}
          </Text>
          <Text className="text-sm text-muted">
            {t('quiz.answered')} {n(answered)}/{n(questions.length)}
          </Text>
        </View>
        <ProgressBar value={(answered / questions.length) * 100} />
        {resumed && draft.index > 0 && (
          <Text className="text-xs text-muted">{t('quiz.savedHint')}</Text>
        )}
      </View>

      <ScrollView
        key={question.id}
        className="flex-1"
        contentContainerStyle={{ padding: 16, gap: 12 }}
      >
        <Badge text={t('quiz.marks', { count: question.marks })} />
        <Text weight="semibold" className="mb-2 text-xl text-brand">
          {question.question}
        </Text>
        <View
          className="gap-3"
          accessibilityRole="radiogroup"
          accessibilityLabel={t('quiz.answerOptions')}
        >
          {draft.options[question.id].map((option, index) => (
            <OptionRow
              key={option}
              testID={`option-${index}`}
              letter={OPTION_LETTERS[index] ?? String(index + 1)}
              text={option}
              state={selected === option ? 'selected' : 'idle'}
              onPress={() =>
                change({ answers: { ...draft.answers, [question.id]: option } })
              }
            />
          ))}
        </View>
      </ScrollView>

      <View className="flex-row items-center gap-3 border-t border-line bg-surface px-4 py-3">
        <Button
          testID="quiz-previous"
          title={t('quiz.previous')}
          icon={ChevronLeft}
          variant="outline"
          disabled={draft.index === 0}
          onPress={() => goTo(draft.index - 1)}
        />
        <IconButton
          testID="quiz-navigator"
          icon={LayoutGrid}
          label={t('quiz.openNavigator')}
          onPress={() => setNavigatorOpen(true)}
        />
        {isLast ? (
          <Button
            testID="quiz-submit"
            title={t('quiz.submitQuiz')}
            onPress={() => setConfirmOpen(true)}
            className="flex-1"
          />
        ) : (
          <Button
            testID="quiz-next"
            title={t('quiz.next')}
            icon={ChevronRight}
            iconRight
            onPress={() => goTo(draft.index + 1)}
            className="flex-1"
          />
        )}
      </View>

      <Sheet
        open={navigatorOpen}
        onClose={() => setNavigatorOpen(false)}
        title={t('quiz.openNavigator')}
      >
        <ScrollView>
          <View className="flex-row flex-wrap gap-2 py-2">
            {questions.map((item, index) => {
              const done = Boolean(draft.answers[item.id]);
              const current = index === draft.index;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityLabel={t(
                    done ? 'quiz.questionNumberAnswered' : 'quiz.questionNumber',
                    { number: index + 1 },
                  )}
                  accessibilityState={{ selected: current }}
                  onPress={() => {
                    goTo(index);
                    setNavigatorOpen(false);
                  }}
                  className={`h-12 w-12 items-center justify-center rounded-xl border-2 ${
                    done ? 'bg-accent' : 'bg-soft'
                  } ${current ? 'border-brand' : 'border-transparent'}`}
                >
                  <Text
                    weight="semibold"
                    className={done ? 'text-white' : 'text-brand'}
                  >
                    {n(index + 1)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>
        <Button
          title={t('quiz.submitQuiz')}
          onPress={() => {
            setNavigatorOpen(false);
            setConfirmOpen(true);
          }}
          className="mt-3"
        />
      </Sheet>

      <Sheet
        open={confirmOpen}
        onClose={() => {
          if (!submit.isPending) setConfirmOpen(false);
        }}
        title={t('quiz.submitTitle')}
      >
        <Text className={unanswered > 0 ? 'text-danger' : 'text-muted'}>
          {unanswered > 0
            ? t('quiz.unanswered', { count: unanswered })
            : t('quiz.allAnswered', { count: questions.length })}
        </Text>
        {submit.error && (
          <Text className="mt-2 text-danger">
            {errorMessage(
              submit.error,
              t('quiz.submitError'),
              t('quiz.submitOffline'),
            )}
          </Text>
        )}
        <View className="mt-5 flex-row gap-3">
          <Button
            title={t('quiz.reviewAnswers')}
            variant="outline"
            disabled={submit.isPending}
            onPress={() => setConfirmOpen(false)}
            className="flex-1"
          />
          <Button
            testID="quiz-confirm"
            title={t(submit.isPending ? 'quiz.submitting' : 'quiz.submit')}
            busy={submit.isPending}
            onPress={() => submit.mutate()}
            className="flex-1"
          />
        </View>
      </Sheet>
    </View>
  );
}
