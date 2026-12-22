import React from 'react';
import { Pressable, ScrollView } from 'react-native';

import { Text } from './Text';

interface Props<T extends string> {
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  label: string;
}

/** Row of filters; one is always selected. */
export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: Props<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      contentContainerStyle={{ gap: 8 }}
    >
      {options.map(option => {
        const selected = option.key === value;
        return (
          <Pressable
            key={option.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.key)}
            className={`min-h-10 justify-center rounded-full border px-4 ${
              selected ? 'border-accent bg-accent' : 'border-line bg-surface'
            }`}
          >
            <Text
              weight="medium"
              className={`text-sm ${selected ? 'text-white' : 'text-foreground'}`}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
