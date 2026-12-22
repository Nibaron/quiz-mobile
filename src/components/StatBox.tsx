import React from 'react';
import { View } from 'react-native';

import { Text } from './Text';

export function StatBox({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1 items-center rounded-xl bg-surface px-2 py-3">
      <Text weight="bold" className="text-2xl text-brand" numberOfLines={1}>
        {value}
      </Text>
      <Text className="text-center text-xs text-muted" numberOfLines={2}>
        {label}
      </Text>
    </View>
  );
}
