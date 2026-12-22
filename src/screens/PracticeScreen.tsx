import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ChevronRight,
  CloudDownload,
  Dumbbell,
  PartyPopper,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSessionUser } from '../api/session';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { GuestPrompt } from '../components/GuestPrompt';
import {
  OPTION_LETTERS,
  OptionRow,
  type OptionState,
} from '../components/OptionRow';
import { ProgressBar } from '../components/ProgressBar';
import { ScoreRing } from '../components/ScoreRing';
import { Text } from '../components/Text';
import { downloadCompletedQuiz } from '../features/completed-quizzes';
import { useTranslation } from '../i18n/useTranslation';
import type { RootParams } from '../navigation/types';
import {
  getMistakes,
  readOfflineQuiz,
  recordPractice,
  type PracticeQuestion,
} from '../store/practice';
import { useTheme } from '../theme/ThemeProvider';
import { percentOf } from '../utils/score';
import { shuffle } from '../utils/shuffle';

type Props = NativeStackScreenProps<RootParams, 'Practice'>;

const MAX_MISTAKES_PER_ROUND = 20;

const prepare = (questions: PracticeQuestion[]) =>
  shuffle(questions).map(question => ({
    ...question,
    options: shuffle(question.options),
  }));

export function PracticeScreen({ route, navigation }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const user = useSessionUser();
  const userId = user?.id;
  const quizId = 'quizId' in route.params ? route.params.quizId : null;
  const [round, setRound] = useState(0);
  const [questions, setQuestions] = useState<PracticeQuestion[] | null>(null);
  const [failed, setFailed] = useState(false);

  // The questions are fixed when a round starts: answering must not change them
  useEffect(() => {
    if (!userId) return undefined;
    let active = true;
    const load = async () => {
      if (!quizId) return getMistakes(userId);
      if (!readOfflineQuiz(userId, quizId)) {
        await downloadCompletedQuiz(userId, quizId);
      }
      return readOfflineQuiz(userId, quizId)?.questions ?? [];
    };
    setFailed(false);
    setQuestions(null);
    load()
      .then(list => {
        if (!active) return;
        const prepared = prepare(list);
        setQuestions(
          quizId ? prepared : prepared.slice(0, MAX_MISTAKES_PER_ROUND),
        );
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [userId, quizId, round]);

  if (!userId) return <GuestPrompt />;
  if (failed) {
    return (
      <EmptyState
        icon={CloudDownload}
        title={t('offline.title')}
        text={t('practice.needsNetwork')}
        action={{
          title: t('common.tryAgain'),
          onPress: () => setRound(value => value + 1),
        }}
      />
    );
  }
  if (!questions) {
    return (
      <View className="py-16">
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }
  if (questions.length === 0) {
    return (
      <EmptyState
        icon={Dumbbell}
        title={t('practice.emptyTitle')}
        text={t(quizId ? 'practice.locked' : 'practice.emptyText')}
      />
    );
  }
  return (
    <PracticeRound
      key={round}
      questions={questions}
      onAnswer={(question, correct) =>
        recordPractice(userId, question, correct)
      }
      onRestart={() => setRound(value => value + 1)}
      onClose={() => navigation.goBack()}
    />
  );
}

interface RoundProps {
  questions: PracticeQuestion[];
  onAnswer: (question: PracticeQuestion, correct: boolean) => void;
  onRestart: () => void;
  onClose: () => void;
}

/** Shows the right answer after every question, unlike a real quiz. */
export function PracticeRound({
  questions,
  onAnswer,
  onRestart,
  onClose,
}: RoundProps) {
  const { t } = useTranslation();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  if (index >= questions.length) {
    return (
      <View className="flex-1 items-center justify-center gap-4 p-6">
        <ScoreRing percent={percentOf(correctCount, questions.length)} />
        <Text weight="bold" className="text-2xl text-brand">
          {t('practice.doneTitle')}
        </Text>
        <Text className="text-center text-muted">
          {t('practice.doneText', {
            correct: correctCount,
            total: questions.length,
          })}
        </Text>
        <View className="w-full gap-3">
          <Button title={t('practice.again')} onPress={onRestart} />
          <Button
            title={t('practice.close')}
            variant="outline"
            onPress={onClose}
          />
        </View>
      </View>
    );
  }

  const question = questions[index];
  const correct = selected === question.correctAnswer;

  const answer = (option: string) => {
    const right = option === question.correctAnswer;
    setSelected(option);
    if (right) setCorrectCount(count => count + 1);
    onAnswer(question, right);
  };

  const stateOf = (option: string): OptionState => {
    if (!selected) return 'idle';
    if (option === question.correctAnswer) return 'correct';
    return option === selected ? 'wrong' : 'idle';
  };

  return (
    <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
      <View className="gap-2 px-4 py-3">
        <Text weight="semibold" className="text-sm text-accent-text">
          {t('quiz.questionOf', {
            current: index + 1,
            total: questions.length,
          })}
        </Text>
        <ProgressBar value={(index / questions.length) * 100} />
      </View>
      <ScrollView
        key={question.id}
        className="flex-1"
        contentContainerStyle={{ padding: 16, gap: 12 }}
      >
        <Text weight="semibold" className="mb-2 text-xl text-brand">
          {question.question}
        </Text>
        {question.options.map((option, optionIndex) => (
          <OptionRow
            key={option}
            testID={`option-${optionIndex}`}
            letter={OPTION_LETTERS[optionIndex] ?? String(optionIndex + 1)}
            text={option}
            state={stateOf(option)}
            disabled={selected !== null}
            onPress={() => answer(option)}
          />
        ))}
      </ScrollView>
      {selected !== null && (
        <View
          className={`gap-3 border-t border-line px-4 py-3 ${
            correct ? 'bg-success-soft' : 'bg-danger-soft'
          }`}
        >
          <View className="flex-row items-center gap-2">
            {correct && <PartyPopper size={20} color="#15803D" />}
            <Text
              weight="bold"
              accessibilityLiveRegion="polite"
              className={correct ? 'text-success' : 'text-danger'}
            >
              {t(correct ? 'practice.correct' : 'practice.wrong')}
            </Text>
          </View>
          <Button
            testID="practice-next"
            title={t(
              index === questions.length - 1
                ? 'practice.finish'
                : 'practice.next',
            )}
            icon={ChevronRight}
            iconRight
            onPress={() => {
              setSelected(null);
              setIndex(index + 1);
            }}
          />
        </View>
      )}
    </SafeAreaView>
  );
}
