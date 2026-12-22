import React, { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hideToast, useToast } from '../store/toast';
import { Text } from './Text';

const VISIBLE_MS = 3_500;
const TONES = {
  info: 'bg-brand',
  success: 'bg-success',
  error: 'bg-danger',
};

export function Toast() {
  const { id, message, tone } = useToast();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(hideToast, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [id, message]);

  if (!message) return null;
  return (
    <Animated.View
      key={id}
      entering={FadeInDown}
      exiting={FadeOutDown}
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: insets.bottom + 92,
      }}
    >
      <Pressable
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        onPress={hideToast}
        className={`rounded-xl px-4 py-3 ${TONES[tone]}`}
      >
        <Text weight="medium" className="text-surface">
          {message}
        </Text>
      </Pressable>
    </Animated.View>
  );
}
