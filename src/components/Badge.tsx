import React from 'react';
import { View } from 'react-native';

import { Text } from './Text';

type Tone = 'soft' | 'success' | 'danger' | 'warning';

const BOX: Record<Tone, string> = {
  soft: 'bg-soft',
  success: 'bg-success-soft',
  danger: 'bg-danger-soft',
  warning: 'bg-warning-soft',
};

const LABEL: Record<Tone, string> = {
  soft: 'text-brand',
  success: 'text-success',
  danger: 'text-danger',
  warning: 'text-warning',
};

export function Badge({ text, tone = 'soft' }: { text: string; tone?: Tone }) {
  return (
    <View className={`self-start rounded-full px-3 py-0.5 ${BOX[tone]}`}>
      <Text weight="medium" className={`text-sm ${LABEL[tone]}`}>
        {text}
      </Text>
    </View>
  );
}
