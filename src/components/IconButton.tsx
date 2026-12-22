import React from 'react';
import { Pressable } from 'react-native';
import type { LucideIcon } from 'lucide-react-native';

import { useTheme } from '../theme/ThemeProvider';
import { cn } from '../utils/cn';

interface Props {
  icon: LucideIcon;
  label: string;
  onPress: () => void;
  color?: string;
  fill?: string;
  className?: string;
  testID?: string;
}

export function IconButton({
  icon: Icon,
  label,
  onPress,
  color,
  fill = 'none',
  className,
  testID,
}: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      className={cn(
        'h-11 w-11 items-center justify-center rounded-full active:bg-soft',
        className,
      )}
    >
      <Icon size={22} color={color ?? colors.brand} fill={fill} />
    </Pressable>
  );
}
