import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useNetInfo } from '@react-native-community/netinfo';
import { WifiOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { checkServer, useServerStatus } from '../features/server-status';
import { useTranslation } from '../i18n/useTranslation';
import { useTheme } from '../theme/ThemeProvider';
import { Button } from './Button';
import { Text } from './Text';

/** Explains a wait: the phone is offline, or the server is still waking up. */
export function ServerBanner() {
  const { t, n } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { status, startedAt } = useServerStatus();
  const offline = useNetInfo().isConnected === false;
  const [now, setNow] = useState(startedAt);

  useEffect(() => {
    if (status !== 'waking') return undefined;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1_000);
    return () => clearInterval(timer);
  }, [status]);

  if (!offline && status !== 'waking' && status !== 'offline') return null;

  const seconds = Math.max(0, Math.round((now - startedAt) / 1_000));
  const waking = !offline && status === 'waking';

  return (
    <View
      className="border-b border-line bg-warning-soft px-4 pb-2"
      style={{ paddingTop: insets.top + 8 }}
      accessibilityLiveRegion="polite"
    >
      <View className="flex-row items-center gap-3">
        {waking ? (
          <ActivityIndicator color={colors.warning} />
        ) : (
          <WifiOff size={20} color={colors.warning} />
        )}
        <View className="flex-1">
          <Text weight="semibold" className="text-sm text-warning">
            {offline
              ? t('offline.notice')
              : t(waking ? 'server.wakingTitle' : 'server.offlineTitle')}
          </Text>
          {!offline && (
            <Text className="text-sm text-warning">
              {t(waking ? 'server.wakingText' : 'server.offlineText')}
            </Text>
          )}
        </View>
        {waking && (
          <Text className="text-sm text-warning">
            {t('server.elapsed', { seconds: n(seconds) })}
          </Text>
        )}
        {!offline && !waking && (
          <Button
            title={t('common.tryAgain')}
            variant="ghost"
            onPress={checkServer}
          />
        )}
      </View>
    </View>
  );
}
