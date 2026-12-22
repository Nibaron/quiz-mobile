import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import type { UseQueryResult } from '@tanstack/react-query';
import { CircleAlert, WifiOff } from 'lucide-react-native';

import { errorMessage } from '../api/client';
import { useTranslation } from '../i18n/useTranslation';
import { useTheme } from '../theme/ThemeProvider';
import { EmptyState } from './EmptyState';

interface Props {
  query: Pick<
    UseQueryResult,
    'data' | 'error' | 'fetchStatus' | 'refetch' | 'isPending'
  >;
  errorTitle: string;
}

/** What to show while a query has no data yet: loading, offline or an error. */
export function QueryState({ query, errorTitle }: Props) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const retry = {
    title: t('common.tryAgain'),
    onPress: () => {
      query.refetch();
    },
  };

  if (query.fetchStatus === 'paused') {
    return (
      <EmptyState
        icon={WifiOff}
        title={t('offline.title')}
        text={t('offline.text')}
      />
    );
  }
  if (query.error && query.fetchStatus === 'idle') {
    return (
      <EmptyState
        icon={CircleAlert}
        title={errorTitle}
        text={errorMessage(
          query.error,
          t('common.genericError'),
          t('common.networkError'),
        )}
        action={retry}
      />
    );
  }
  return (
    <View
      className="items-center py-16"
      accessibilityLabel={t('common.loading')}
    >
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
}
