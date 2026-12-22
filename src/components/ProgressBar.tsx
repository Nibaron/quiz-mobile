import React from 'react';
import { View } from 'react-native';

import { cn } from '../utils/cn';

export function ProgressBar({
  value,
  className,
}: {
  /** 0 to 100 */
  value: number;
  className?: string;
}) {
  const percent = Math.min(Math.max(value, 0), 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(percent) }}
      className={cn('h-2 overflow-hidden rounded-full bg-soft', className)}
    >
      <View
        className="h-full rounded-full bg-accent"
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
