import React from 'react';
import { View, type ViewProps } from 'react-native';

import { cn } from '../utils/cn';

export function Card({
  className,
  ...props
}: ViewProps & { className?: string }) {
  return (
    <View
      className={cn(
        'rounded-2xl border border-line bg-surface p-4',
        className,
      )}
      {...props}
    />
  );
}
