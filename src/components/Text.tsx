import React from 'react';
import { Text as NativeText, type TextProps } from 'react-native';

import { useSettings } from '../store/settings';
import { cn } from '../utils/cn';

type Weight = 'regular' | 'medium' | 'semibold' | 'bold' | 'display';

interface Props extends TextProps {
  weight?: Weight;
  className?: string;
}

// Android picks a font by file name, so each weight is its own family
const FONTS: Record<Weight, string> = {
  regular: 'HindSiliguri-Regular',
  medium: 'HindSiliguri-Medium',
  semibold: 'HindSiliguri-SemiBold',
  bold: 'HindSiliguri-Bold',
  display: 'Jaro-Regular',
};

/** App text. "display" is the heading font; it has no Bangla letters. */
export function Text({
  weight = 'regular',
  className,
  style,
  ...props
}: Props) {
  const lang = useSettings(state => state.lang);
  const font = weight === 'display' && lang === 'bn' ? 'bold' : weight;
  return (
    <NativeText
      className={cn('text-base text-foreground', className)}
      style={[{ fontFamily: FONTS[font] }, style]}
      {...props}
    />
  );
}
