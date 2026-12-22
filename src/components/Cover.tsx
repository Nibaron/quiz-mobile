import React from 'react';
import { Image, View } from 'react-native';

import { COVERS } from '../assets/covers';
import { Text } from './Text';

/** Quiz cover. Quizzes added after this app version get a plain one. */
export const Cover = React.memo(function QuizCover({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const source = COVERS[slug];
  if (source) {
    return (
      <Image
        source={source}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
        // Without the height, the file's own height would win over the ratio
        style={{ width: '100%', height: 'auto', aspectRatio: 16 / 9 }}
      />
    );
  }
  return (
    <View
      className="items-center justify-center bg-accent px-6"
      style={{ width: '100%', aspectRatio: 16 / 9 }}
    >
      <Text weight="bold" numberOfLines={3} className="text-center text-2xl text-white">
        {title}
      </Text>
    </View>
  );
});
