import React from 'react';
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { useTranslation } from '../i18n/useTranslation';
import { useTheme } from '../theme/ThemeProvider';
import { Text } from './Text';

const STROKE = 12;

export function ScoreRing({
  percent,
  size = 132,
}: {
  percent: number;
  size?: number;
}) {
  const { colors } = useTheme();
  const { n } = useTranslation();
  const radius = (size - STROKE) / 2;
  const length = 2 * Math.PI * radius;
  const shared = {
    cx: size / 2,
    cy: size / 2,
    r: radius,
    strokeWidth: STROKE,
    fill: 'none',
  };
  return (
    <View
      className="items-center justify-center"
      style={{ width: size, height: size }}
    >
      <Svg
        width={size}
        height={size}
        style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}
      >
        <Circle {...shared} stroke={colors.line} />
        <Circle
          {...shared}
          stroke={colors.accent}
          strokeLinecap="round"
          strokeDasharray={`${length} ${length}`}
          strokeDashoffset={length * (1 - percent / 100)}
          strokeOpacity={percent > 0 ? 1 : 0}
        />
      </Svg>
      <Text weight="bold" className="text-3xl text-brand">
        {n(percent)}%
      </Text>
    </View>
  );
}
