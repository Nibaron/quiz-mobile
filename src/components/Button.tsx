import React from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { useTheme } from '../theme/ThemeProvider';
import { cn } from '../utils/cn';
import { Text } from './Text';

type Variant = 'primary' | 'outline' | 'danger' | 'ghost';

interface Props {
  title: string;
  onPress: () => void;
  variant?: Variant;
  icon?: LucideIcon;
  /** Shows the icon after the title. */
  iconRight?: boolean;
  busy?: boolean;
  disabled?: boolean;
  className?: string;
  testID?: string;
}

const BOX: Record<Variant, string> = {
  primary: 'bg-accent border-accent',
  outline: 'bg-surface border-line',
  danger: 'bg-danger-soft border-danger-soft',
  ghost: 'border-transparent',
};

const LABEL: Record<Variant, string> = {
  primary: 'text-white',
  outline: 'text-accent-text',
  danger: 'text-danger',
  ghost: 'text-accent-text',
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon: Icon,
  iconRight,
  busy,
  disabled,
  className,
  testID,
}: Props) {
  const { colors } = useTheme();
  const color = {
    primary: '#FFFFFF',
    outline: colors['accent-text'],
    danger: colors.danger,
    ghost: colors['accent-text'],
  }[variant];
  const inactive = disabled || busy;
  const mark = busy ? (
    <ActivityIndicator size="small" color={color} />
  ) : (
    Icon && <Icon size={18} color={color} />
  );

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive}
      onPress={onPress}
      className={cn(
        'min-h-12 flex-row items-center justify-center gap-2 rounded-xl border px-4 py-2 active:opacity-80',
        BOX[variant],
        inactive && 'opacity-50',
        className,
      )}
    >
      {!iconRight && mark}
      <Text weight="semibold" className={`text-center ${LABEL[variant]}`}>
        {title}
      </Text>
      {iconRight && mark}
    </Pressable>
  );
}
