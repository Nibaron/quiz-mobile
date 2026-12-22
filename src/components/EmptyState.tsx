import React from 'react';
import { View } from 'react-native';
import { Inbox, type LucideIcon } from 'lucide-react-native';

import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { Text } from './Text';

interface Props {
  title: string;
  text?: string;
  icon?: LucideIcon;
  action?: { title: string; onPress: () => void };
}

export function EmptyState({ title, text, icon: Icon = Inbox, action }: Props) {
  const { colors } = useTheme();
  return (
    <View className="items-center px-6 py-12">
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-soft">
        <Icon size={30} color={colors['accent-text']} />
      </View>
      <Text weight="bold" className="text-center text-xl text-brand">
        {title}
      </Text>
      {text ? (
        <Text className="mt-1 text-center text-muted">{text}</Text>
      ) : null}
      {action && (
        <Button
          title={action.title}
          onPress={action.onPress}
          className="mt-5 px-6"
        />
      )}
    </View>
  );
}
