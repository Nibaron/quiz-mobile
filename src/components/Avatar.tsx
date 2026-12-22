import React from 'react';
import { Image, View } from 'react-native';

import { Text } from './Text';

interface Props {
  name: string;
  uri?: string | null;
  size?: number;
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => Array.from(part)[0] ?? '')
    .join('')
    .toUpperCase();

/** The user's picture, or their initials when there is none. */
export function Avatar({ name, uri, size = 44 }: Props) {
  // Relative paths (/avatars/...) belong to the web app
  const picture = uri && /^(data:|https:)/.test(uri) ? uri : null;
  const box = { width: size, height: size, borderRadius: size / 2 };
  if (picture) {
    return (
      <Image source={{ uri: picture }} style={box} accessibilityLabel={name} />
    );
  }
  return (
    <View
      style={box}
      accessibilityLabel={name}
      className="items-center justify-center bg-accent"
    >
      <Text
        weight="bold"
        className="text-white"
        style={{ fontSize: size * 0.38, lineHeight: size * 0.56 }}
      >
        {initials(name)}
      </Text>
    </View>
  );
}
