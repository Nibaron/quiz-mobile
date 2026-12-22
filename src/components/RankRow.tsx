import React from 'react';
import { View } from 'react-native';
import { Medal } from 'lucide-react-native';

import { useTranslation } from '../i18n/useTranslation';
import { Avatar } from './Avatar';
import { Text } from './Text';

const MEDALS: Record<number, string> = {
  1: '#D97706',
  2: '#64748B',
  3: '#B45309',
};

interface Props {
  rank: number;
  name: string;
  avatar?: string | null;
  detail: string;
  score: string;
  isMe: boolean;
}

export const RankRow = React.memo(function LeaderboardRow({
  rank,
  name,
  avatar,
  detail,
  score,
  isMe,
}: Props) {
  const { t, n } = useTranslation();
  return (
    <View
      className={`mt-2 flex-row items-center gap-3 rounded-2xl border p-3 ${
        isMe ? 'border-accent bg-soft' : 'border-line bg-surface'
      }`}
    >
      <View className="w-8 items-center">
        {MEDALS[rank] ? (
          <Medal size={26} color={MEDALS[rank]} accessibilityLabel={n(rank)} />
        ) : (
          <Text weight="semibold" className="text-muted">
            {n(rank)}
          </Text>
        )}
      </View>
      <Avatar name={name} uri={avatar} size={40} />
      <View className="flex-1">
        <Text weight="semibold" className="text-brand" numberOfLines={1}>
          {name}
          {isMe ? ` (${t('common.you')})` : ''}
        </Text>
        <Text className="text-sm text-muted">{detail}</Text>
      </View>
      <Text weight="bold" className="text-lg text-accent-text">
        {score}
      </Text>
    </View>
  );
});
