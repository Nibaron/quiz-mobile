import React, { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import {
  ChartColumn,
  Heart,
  House,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '../components/Text';
import { useTheme } from '../theme/ThemeProvider';
import type { TabParams } from './types';

const HEIGHT = 64;
const SIDE_MARGIN = 16;
const BOTTOM_MARGIN = 10;
const PADDING = 6;
const ICON_SIZE = 23;

const ICONS: Record<keyof TabParams, LucideIcon> = {
  Home: House,
  Saved: Heart,
  Progress: ChartColumn,
  Profile: UserRound,
};

/** Room a tab screen leaves at its end, so the floating bar covers nothing. */
export const useTabBarSpace = () =>
  useSafeAreaInsets().bottom + BOTTOM_MARGIN + HEIGHT + 16;

const useKeyboardOpen = () => {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);
  return open;
};

interface Sizes {
  /** Width of a tab that is not selected. */
  small: number;
  /** Width of the selected tab, which also shows its name. */
  wide: number;
}

/** 1 for the selected tab, 0 for the others, in between while moving. */
const closeness = (position: number, index: number) => {
  'worklet';
  return Math.max(0, 1 - Math.abs(position - index));
};

function TabItem({
  icon: Icon,
  label,
  index,
  selected,
  position,
  sizes,
  onPress,
  onLongPress,
}: {
  icon: LucideIcon;
  label: string;
  index: number;
  selected: boolean;
  position: SharedValue<number>;
  sizes: Sizes;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const { colors } = useTheme();
  const { small, wide } = sizes;
  const box = useAnimatedStyle(() => ({
    width: small + (wide - small) * closeness(position.value, index),
  }));
  const whenSelected = useAnimatedStyle(() => ({
    opacity: closeness(position.value, index),
  }));
  const whenNot = useAnimatedStyle(() => ({
    opacity: 1 - closeness(position.value, index),
  }));

  return (
    <Animated.View style={[styles.item, box]}>
      <Pressable
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected }}
        onPress={onPress}
        onLongPress={onLongPress}
        style={styles.fill}
      >
        <Animated.View style={[styles.content, whenNot]}>
          <Icon size={ICON_SIZE} color={colors.muted} />
        </Animated.View>
        {/* Fixed width: the name is uncovered, not squeezed, as the tab opens */}
        <Animated.View style={[styles.content, whenSelected]}>
          <View style={[styles.label, { width: wide }]}>
            <Icon size={ICON_SIZE - 2} color="#FFFFFF" strokeWidth={2.4} />
            <Text
              weight="semibold"
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
              className="shrink text-sm text-white"
            >
              {label}
            </Text>
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

/** Floating menu: a pill slides to the selected tab and shows its name. */
export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const space = useTabBarSpace();
  const keyboardOpen = useKeyboardOpen();
  const [width, setWidth] = useState(0);
  const position = useSharedValue(state.index);

  useEffect(() => {
    position.value = withSpring(state.index, {
      damping: 22,
      stiffness: 240,
      overshootClamping: true,
    });
  }, [position, state.index]);

  const count = state.routes.length;
  const wide = Math.min(Math.max(width * 0.38, 124), 170);
  const small = (width - wide) / (count - 1);
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: position.value * small }],
  }));

  if (keyboardOpen) return null;
  return (
    <>
      {/* The page fades out below the bar */}
      <View
        pointerEvents="none"
        style={[
          styles.fade,
          {
            height: space,
            experimental_backgroundImage: `linear-gradient(to bottom, ${colors.background}00, ${colors.background} 75%)`,
          },
        ]}
      />
      <View
        style={[
          styles.bar,
          {
            bottom: insets.bottom + BOTTOM_MARGIN,
            backgroundColor: colors.surface,
            borderColor: colors.line,
            boxShadow:
              scheme === 'dark'
                ? '0px 8px 24px rgba(0, 0, 0, 0.5)'
                : '0px 8px 24px rgba(76, 29, 149, 0.18)',
          },
        ]}
      >
        <View
          accessibilityRole="tablist"
          style={styles.row}
          onLayout={event => setWidth(event.nativeEvent.layout.width)}
        >
          {width > 0 && (
            <Animated.View
              style={[
                styles.pill,
                { width: wide, backgroundColor: colors.accent },
                pill,
              ]}
            />
          )}
          {width > 0 &&
            state.routes.map((route, index) => {
              const selected = state.index === index;
              return (
                <TabItem
                  key={route.key}
                  icon={ICONS[route.name as keyof TabParams]}
                  label={descriptors[route.key].options.title ?? route.name}
                  index={index}
                  selected={selected}
                  position={position}
                  sizes={{ small, wide }}
                  onPress={() => {
                    const event = navigation.emit({
                      type: 'tabPress',
                      target: route.key,
                      canPreventDefault: true,
                    });
                    if (!selected && !event.defaultPrevented) {
                      navigation.navigate(route.name, route.params);
                    }
                  }}
                  onLongPress={() =>
                    navigation.emit({ type: 'tabLongPress', target: route.key })
                  }
                />
              );
            })}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  bar: {
    position: 'absolute',
    left: SIDE_MARGIN,
    right: SIDE_MARGIN,
    height: HEIGHT,
    padding: PADDING,
    borderRadius: HEIGHT / 2,
    borderWidth: StyleSheet.hairlineWidth,
  },
  row: { flex: 1, flexDirection: 'row' },
  pill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    borderRadius: HEIGHT / 2,
  },
  item: { height: '100%', overflow: 'hidden' },
  fill: { flex: 1 },
  content: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
  },
});
