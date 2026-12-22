import React from 'react';
import { Pressable, View } from 'react-native';
import { Check, X } from 'lucide-react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

export const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong';

interface Props {
  letter: string;
  text: string;
  state: OptionState;
  disabled?: boolean;
  onPress?: () => void;
  testID?: string;
}

const BOX: Record<OptionState, string> = {
  idle: 'border-line bg-surface',
  selected: 'border-accent bg-soft',
  correct: 'border-success bg-success-soft',
  wrong: 'border-danger bg-danger-soft',
};

const LETTER: Record<OptionState, string> = {
  idle: 'bg-soft',
  selected: 'bg-accent',
  correct: 'bg-success',
  wrong: 'bg-danger',
};

/** One answer option, in a quiz, in practice and in the answer review. */
export function OptionRow({
  letter,
  text,
  state,
  disabled,
  onPress,
  testID,
}: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ checked: state !== 'idle', disabled }}
      disabled={disabled || !onPress}
      onPress={onPress}
      className={`min-h-14 flex-row items-center gap-3 rounded-xl border-2 px-3 py-2 ${BOX[state]}`}
    >
      <View
        className={`h-8 w-8 items-center justify-center rounded-lg ${LETTER[state]}`}
      >
        {state === 'correct' ? (
          <Check size={18} color={colors.surface} />
        ) : state === 'wrong' ? (
          <X size={18} color={colors.surface} />
        ) : (
          <Text
            weight="bold"
            className={`text-sm ${
              state === 'selected' ? 'text-white' : 'text-brand'
            }`}
          >
            {letter}
          </Text>
        )}
      </View>
      <Text
        weight={state === 'idle' ? 'regular' : 'semibold'}
        className="flex-1"
      >
        {text}
      </Text>
    </Pressable>
  );
}
